import { Interaction } from "@web/public/interaction";
import { registry } from "@web/core/registry";
import { _t } from "@web/core/l10n/translation";

export class SignatureFieldEdit extends Interaction {
    static selector = ".s_website_form_signature";
    dynamicContent = {
        ".s_website_form_signature_hint_text": { "t-out": () => _t("Click to Sign") },
    };
}

registry.category("public.interactions.edit").add("website.form.signature_field", {
    Interaction: SignatureFieldEdit,
});
