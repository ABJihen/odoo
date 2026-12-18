import { after } from "@odoo/hoot";
import * as spreadsheet from "@odoo/o-spreadsheet";
import { patch } from "@web/core/utils/patch";
import { spreadsheetLinkMenuCellService } from "@spreadsheet/ir_ui_menu/index";

const { urlRegistry } = spreadsheet.registries;

// The service puts its env in the global url registry
patch(spreadsheetLinkMenuCellService, {
    start() {
        const content = { ...urlRegistry.content };
        after(() => {
            urlRegistry.content = content;
        });
        return super.start(...arguments);
    },
});
