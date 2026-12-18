import { expect, test } from "@odoo/hoot";
import { resize } from "@odoo/hoot-dom";
import { animationFrame } from "@odoo/hoot-mock";
import { App, Component, useRef, useState, xml } from "@odoo/owl";
import { mountWithCleanup } from "@web/../tests/web_test_helpers";

import { usePicker } from "@web/core/emoji_picker/emoji_picker";

test("small screen picker is destroyed with its component", async () => {
    class Picker extends Component {
        static props = ["*"];
        static template = xml`<div class="o-test-picker"/>`;
    }
    class Owner extends Component {
        static props = ["*"];
        static template = xml`<div t-ref="anchor"/>`;
        setup() {
            this.anchor = useRef("anchor");
            this.picker = usePicker(Picker, undefined, {});
        }
    }
    class Parent extends Component {
        static components = { Owner };
        static props = ["*"];
        static template = xml`<Owner t-if="state.show"/>`;
        setup() {
            this.state = useState({ show: true });
        }
    }
    await resize({ width: 375 });
    const parent = await mountWithCleanup(Parent);
    const owner = Object.values(parent.__owl__.children)[0].component;
    owner.picker.open(owner.anchor);
    await animationFrame();
    expect(".o-test-picker").toHaveCount(1);
    const pickerApps = () => [...App.apps].filter((app) => app.name === "Popout");
    expect(pickerApps()).toHaveLength(1);

    parent.state.show = false;
    await animationFrame();
    expect(pickerApps()).toHaveLength(0);
});
