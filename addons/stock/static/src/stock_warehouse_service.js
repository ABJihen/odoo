import { rpcBus } from "@web/core/network/rpc";
import { UPDATE_METHODS } from "@web/core/orm_plugin";
import { registry } from "@web/core/registry";

registry.category("services").add("stock_warehouse", {
    dependencies: ["action", "bus_service", "ui"],
    start(env, { action, bus_service, ui }) {
        // Checked when the save is sent, as its response (closing the dialog) and the
        // bus notification can arrive in any order
        let lastSaveFromFormDialog = false;
        rpcBus.addEventListener("RPC:REQUEST", ({ detail: { data } }) => {
            if (UPDATE_METHODS.includes(data.params.method)) {
                lastSaveFromFormDialog =
                    data.params.method === "web_save" && ui.activeElement !== document;
            }
        });
        const reloadAfterSave = ({ detail: { data, error } }) => {
            if (!error && UPDATE_METHODS.includes(data.params.method) && ui.activeElement === document) {
                rpcBus.removeEventListener("RPC:RESPONSE", reloadAfterSave);
                action.doAction("reload_context");
            }
        };
        bus_service.subscribe("stock_group_sync", () => {
            if (lastSaveFromFormDialog) {
                rpcBus.addEventListener("RPC:RESPONSE", reloadAfterSave);
            } else {
                action.doAction("reload_context");
            }
        });
    },
});
