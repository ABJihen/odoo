import { beforeEach, expect, test } from "@odoo/hoot";
import { getService, makeMockEnv, mockService } from "@web/../tests/web_test_helpers";

import { rpcBus } from "@web/core/network/rpc";

let groupSync;
const dialog = document.createElement("div");

beforeEach(async () => {
    mockService("action", {
        async doAction(action) {
            expect.step(action);
        },
    });
    mockService("bus_service", {
        subscribe(type, callback) {
            if (type === "stock_group_sync") {
                groupSync = callback;
            }
        },
    });
    await makeMockEnv();
});

const request = (method) =>
    rpcBus.trigger("RPC:REQUEST", {
        data: { params: { model: "stock.warehouse", method } },
        settings: {},
    });
const saveFormBehind = (error) =>
    rpcBus.trigger("RPC:RESPONSE", {
        data: { params: { model: "stock.route", method: "web_save" } },
        settings: {},
        ...(error ? { error } : { result: {} }),
    });

test("no dialog: reload right away", async () => {
    groupSync();
    expect.verifySteps(["reload_context"]);
});

test("save in a form dialog, closed before the bus notification: reload after the save of the form behind", async () => {
    getService("ui").activateElement(dialog);
    request("web_save");
    getService("ui").deactivateElement(dialog);
    groupSync();
    expect.verifySteps([]);
    saveFormBehind({ message: "error" });
    expect.verifySteps([]);
    saveFormBehind();
    expect.verifySteps(["reload_context"]);
});

test("save in a form dialog, still open at the bus notification: reload after the save of the form behind", async () => {
    getService("ui").activateElement(dialog);
    request("web_save");
    groupSync();
    getService("ui").deactivateElement(dialog);
    expect.verifySteps([]);
    saveFormBehind();
    expect.verifySteps(["reload_context"]);
});

test("archive in a confirmation dialog: reload right away", async () => {
    getService("ui").activateElement(dialog);
    request("action_archive");
    groupSync();
    expect.verifySteps(["reload_context"]);
});
