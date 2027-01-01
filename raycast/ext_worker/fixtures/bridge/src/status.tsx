import { MenuBarExtra } from "@raycast/api";
import { useState } from "react";

export default function Status() {
  const [title, setTitle] = useState("Start");
  return <MenuBarExtra title="Probe">
    <MenuBarExtra.Section title="Section">
      <MenuBarExtra.Submenu title="Menu">
        <MenuBarExtra.Item title={title} onAction={() => setTitle("Done")} />
      </MenuBarExtra.Submenu>
    </MenuBarExtra.Section>
    <MenuBarExtra.Separator />
  </MenuBarExtra>;
}
