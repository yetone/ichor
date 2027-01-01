import { Action, ActionPanel, Detail, Form, Grid, Image, List, getPreferenceValues, showHUD, useNavigation } from "@raycast/api";
import { useState } from "react";

function Editor() {
  const { pop } = useNavigation();
  async function submit({ tags, date, files, memo }) {
    await showHUD([tags.join("+"), date.toISOString().slice(0,10), files[0], memo].join(" / "));
    pop();
  }
  return <Form actions={<ActionPanel><Action.SubmitForm onSubmit={submit} /></ActionPanel>}>
    <Form.Description title="Title" text="Native controls" />
    <Form.PasswordField id="secret" title="Secret" />
    <Form.Separator />
    <Form.TagPicker id="tags" title="Tags">
      <Form.TagPicker.Item title="Blue" value="blue" />
      <Form.TagPicker.Item title="Red" value="red" />
    </Form.TagPicker>
    <Form.DatePicker id="date" title="Day" defaultValue={new Date("2026-02-01")} />
    <Form.FilePicker id="files" title="Files" />
    <Form.TextArea id="memo" title="Memo" defaultValue="Hello" />
  </Form>;
}

export default function Command() {
  const { name, compact, unit } = getPreferenceValues();
  const [ready, setReady] = useState(false);
  return <List isShowingDetail>
    <List.Item id="probe" title={name} subtitle={compact ? unit : "expanded"}
      detail={<List.Item.Detail markdown="**Body**" />}
      actions={<ActionPanel>
        <ActionPanel.Section>
          <ActionPanel.Submenu title="More" onOpen={() => setReady(true)}>
            <Action.Push title={ready ? "Check" : "Waiting"} target={<Detail markdown="Nested" />} />
          </ActionPanel.Submenu>
          <Action.Push title="Direct" shortcut={{key:"d",modifiers:["cmd"]}} target={<Detail markdown="Direct" />} />
          <Action.CreateSnippet title="Save Character" snippet={{ name: "Character", keyword: "!arrow", text: "→\tline\n2" }} />
          <Action.Push title="Gallery" target={
            <Grid columns={4} aspectRatio={Grid.AspectRatio.ThreeToTwo} fit={Grid.Fit.Fill} inset={Grid.Inset.Small}>
              <Grid.Item title="Picture" content={{ source:"test.svg", mask:Image.Mask.Circle }}
                actions={<ActionPanel><Action.Push title="Edit" target={<Editor />} /></ActionPanel>} />
            </Grid>
          } />
        </ActionPanel.Section>
      </ActionPanel>} />
  </List>;
}
