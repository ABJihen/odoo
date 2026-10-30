import { FloatField, floatField } from "@web/views/fields/float/float_field";
import { formatDate } from "@web/core/l10n/dates";
import { formatFloat } from "@web/views/fields/formatters";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { onWillStart } from "@odoo/owl";

export class ForecastWidgetField extends FloatField {
    static template = "stock.ForecastWidget";
    setup() {
        this.actionService = useService("action");
        this.orm = useService("orm");

        const digits = this.props.record.fields.forecast_availability.digits;
        this.options = { digits, thousandsSep: "", decimalPoint: "." };

        onWillStart(async () => {
            const rootContext = this.env.model.root.context;
            if (
                rootContext.onReloadForecastProduct &&
                rootContext.onReloadForecastProduct === this.props.record.data.product_id.id
            ) {
                this._openReport();
            }
        });
    }

    get forecastExpectedDate() {
        return formatDate(
            this.props.record.data.forecast_expected_date,
            this.props.record.fields.forecast_expected_date
        );
<<<<<<< 864a830e84bc67bcb25171336cadf6e0dab8b3ea
        if (data.forecast_expected_date && data.date_deadline) {
            this.forecastIsLate = data.forecast_expected_date > data.date_deadline;
        }
        const digits = fields.forecast_availability.digits;
        const options = { digits, thousandsSep: "", decimalPoint: "." };
        const forecast_availability = parseFloat(formatFloat(data.forecast_availability, options));
        this.product_qty = parseFloat(formatFloat(data.product_qty, options));
        this.willBeFulfilled = forecast_availability >= this.product_qty;
||||||| 87e8e6fc83c70688fee60cba3a44bcd6b5ed0c1b
        if (data.forecast_expected_date && data.date_deadline) {
            this.forecastIsLate = data.forecast_expected_date > data.date_deadline;
        }
        const digits = fields.forecast_availability.digits;
        const options = { digits, thousandsSep: "", decimalPoint: "." };
        const forecast_availability = parseFloat(formatFloat(data.forecast_availability, options));
        const product_qty = parseFloat(formatFloat(data.product_qty, options));
        this.willBeFulfilled = forecast_availability >= product_qty;
        this.state = data.state;
=======
    }

    get forecastIsLate() {
        const data = this.props.record.data;
        return (
            data.forecast_expected_date &&
            data.date_deadline &&
            data.forecast_expected_date > data.date_deadline
        );
    }

    get forecastAvailability() {
        return parseFloat(formatFloat(this.props.record.data.forecast_availability, this.options));
    }

    get productQty() {
        return parseFloat(formatFloat(this.props.record.data.product_qty, this.options));
    }

    get willBeFulfilled() {
        return this.forecastAvailability >= this.productQty;
>>>>>>> 2259e123e3831064f6c9e52993dd691832037ec1
    }

    //--------------------------------------------------------------------------
    // Handlers
    //--------------------------------------------------------------------------

    /**
     * Opens the Forecast Report for the `stock.move` product.
     */
    async _openReport(ev) {
<<<<<<< 864a830e84bc67bcb25171336cadf6e0dab8b3ea
        ev.preventDefault();
        ev.stopPropagation();
        if (!this.props.record.data.is_storable) {
||||||| 87e8e6fc83c70688fee60cba3a44bcd6b5ed0c1b
        ev.preventDefault();
        ev.stopPropagation();
        if (!this.resId || !this.props.record.data.is_storable) {
=======
        ev?.preventDefault();
        ev?.stopPropagation();
        if (!this.props.record.data.is_storable) {
            return;
        }
        if (!this.props.record.resId) {
            await this.env.model.root.save();
            this.env.config.setDisplayName(this.env.model.root.data.display_name);
            this.env.model.root.context.onReloadForecastProduct =
                this.props.record.data.product_id.id;
>>>>>>> 2259e123e3831064f6c9e52993dd691832037ec1
            return;
        }
        const action = await this.orm.call("stock.move", "action_product_forecast_report", [
            this.props.record.resId,
        ]);
        this.actionService.doAction(action);
    }

    get decoration() {
        if (!this.forecastExpectedDate && this.willBeFulfilled){
            return "text-bg-success"
        } else if (this.forecastExpectedDate && this.willBeFulfilled){
            return this.forecastIsLate ? 'text-bg-danger' : 'text-bg-warning'
        } else {
            return 'text-bg-danger'
        }

    }
}

export const forecastWidgetField = {
    ...floatField,
    component: ForecastWidgetField,
};

registry.category("fields").add("forecast_widget", forecastWidgetField);
