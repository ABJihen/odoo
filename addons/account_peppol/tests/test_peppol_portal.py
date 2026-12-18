from odoo.tests import HttpCase, tagged
from odoo.tools import urls

from odoo.addons.account_peppol.tests.common import mock_lookup_success
from odoo.addons.base.tests.common import BaseCommon


@tagged('-at_install', 'post_install')
class TestPeppolPortal(BaseCommon, HttpCase):

    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.env['ir.config_parameter'].sudo().set_str('account_peppol.edi.mode', 'test')
        cls.country_be = cls.quick_ref('base.be')
        cls.env.company.write({
            'country_id': cls.country_be.id,
            'routing_identifier': '0208:0239843188',
            'account_peppol_proxy_state': 'sender',
        })
        cls.portal_user = cls._create_new_portal_user()
        cls.partner = cls.portal_user.partner_id
        cls.partner.write({
            'country_id': cls.country_be.id,
            'vat': 'BE0477472701',
        })
        cls.submit_url = urls.urljoin(cls.base_url(), '/my/address/submit')

    def _submit(self, **extra):
        payload = {
            'name': self.partner.name or 'Portal Partner',
            'email': self.partner.email or 'portal@example.com',
            'street': 'Rue de la Loi 1',
            'city': 'Brussels',
            'zip': '1000',
            'country_id': str(self.country_be.id),
            'phone': '+3221234567',
            'csrf_token': self.csrf_token(),
            'partner_id': str(self.partner.id),
            **extra,
        }
        return self.url_open(self.submit_url, data=payload).json()

    def test_portal_peppol_pseudo_fields_write_override(self):
        """Portal /my/account renders EAS and endpoint pseudo fields and writes to routing_identifier_override."""
        self.assertNotIn('routing_scheme', self.partner._fields)
        self.assertNotIn('routing_endpoint', self.partner._fields)

        self.authenticate(self.portal_user.login, self.portal_user.login)

        response = self.url_open('/my/account')
        self.assertEqual(response.status_code, 200)
        self.assertIn('name="routing_scheme"', response.text)
        self.assertIn('name="routing_endpoint"', response.text)
        self.assertIn('value="0477472701"', response.text)

        # Missing endpoint highlights pseudo field routing_endpoint.
        res_missing = self._submit(
            invoice_sending_method='peppol',
            invoice_edi_format='ubl_bis3',
            routing_scheme='0208',
            routing_endpoint='',
        )
        self.assertIn('routing_endpoint', res_missing.get('invalid_fields', []))

        # Disallowed scheme highlights routing_scheme.
        res_bad_scheme = self._submit(
            invoice_sending_method='peppol',
            invoice_edi_format='ubl_bis3',
            routing_scheme='9999',
            routing_endpoint='0477472701',
        )
        self.assertIn('routing_scheme', res_bad_scheme.get('invalid_fields', []))

        # Valid Peppol submission stores scheme:endpoint in routing_identifier_override.
        with mock_lookup_success('9925:be0477472701'):
            res_ok = self._submit(
                invoice_sending_method='peppol',
                invoice_edi_format='ubl_bis3',
                routing_scheme='9925',
                routing_endpoint='BE0477472701',
            )
        self.assertEqual(res_ok, {'redirectUrl': '/my/addresses'})
        self.partner.invalidate_recordset()
        self.assertEqual(self.partner.invoice_sending_method, 'peppol')
        self.assertEqual(self.partner.routing_identifier_override, '9925:BE0477472701')
        self.assertEqual(self.partner.routing_identifier, '9925:BE0477472701')

        # Reopening /my/account pre-fills the saved endpoint.
        response_after = self.url_open('/my/account')
        self.assertEqual(response_after.status_code, 200)
        self.assertIn('value="BE0477472701"', response_after.text)
