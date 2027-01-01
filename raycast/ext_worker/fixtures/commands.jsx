// Bundled by worker.test.mjs, with the real @raycast/utils package.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createContext, useContext, useEffect, useMemo, useRef, useCallback, useReducer, useState } from "react";
import {
  Action, ActionPanel, AI, Alert, BrowserExtension, Cache, Clipboard, Color, Detail, Form, Grid, Icon, Image, Keyboard,
  List, LocalStorage, MenuBarExtra, OAuth, Toast, confirmAlert, environment, getPreferenceValues,
  getSelectedText, getApplications, getSelectedFinderItems, showHUD, showToast, useNavigation,
  closeMainWindow, popToRoot, openCommandPreferences, openExtensionPreferences, PopToRootType,
  launchCommand, LaunchType, updateCommandMetadata, preferences, WindowManagement,
} from "@raycast/api";
import {
  getAvatarIcon, getFavicon, useCachedPromise, useCachedState, useExec, useFetch, useForm, usePromise, useSQL,
  withAccessToken, OAuthService, getAccessToken, useLocalStorage, getProgressIcon, runAppleScript, showFailureToast,
} from "@raycast/utils";

const Title = createContext("");
const promise = async () => "promise";
const cached = async () => "cached";

function Editor() {
  const { pop } = useNavigation();
  const { handleSubmit, itemProps } = useForm({
    initialValues: { title: "value" },
    onSubmit: async values => {
      assert.ok(values.day instanceof Date);
      await LocalStorage.setItem("saved", JSON.stringify(values));
      await showHUD("Saved " + values.title);
      pop();
    },
  });
  return <Form enableDrafts actions={<ActionPanel><Action.SubmitForm onSubmit={handleSubmit} /></ActionPanel>}>
    <Form.TextField title="Name" {...itemProps.title} />
    <Form.PasswordField id="secret" />
    <Form.TextArea id="memo" defaultValue="draft" />
    <Form.Checkbox id="enabled" defaultValue={true} />
    <Form.Dropdown id="unit"><Form.Dropdown.Section title="Units">
      <Form.Dropdown.Item title="Gram" value="g" />
    </Form.Dropdown.Section></Form.Dropdown>
    <Form.DatePicker id="day" type={Form.DatePicker.Type.Date} defaultValue={new Date(0)} />
    <Form.TagPicker id="tags"><Form.TagPicker.Item title="Blue" value="blue" /></Form.TagPicker>
    <Form.FilePicker id="files" />
    <Form.Description title="Description" text="Hello" /><Form.Separator />
  </Form>;
}

function Gallery() {
  const { push } = useNavigation();
  return <Grid columns={4} fit={Grid.Fit.Contain} aspectRatio={Grid.AspectRatio.One} inset={Grid.Inset.Medium}
    searchBarAccessory={<Grid.Dropdown><Grid.Dropdown.Item title="All" value="all" /></Grid.Dropdown>}>
    <Grid.EmptyView title="Empty" />
    <Grid.Section title="Art">
      <Grid.Item title="Tint" content={{ value: { color: Color.Green }, tooltip: "Green" }} />
      <Grid.Item title="Portrait" content={{ source: "photo.png", mask: Image.Mask.Circle }} actions={
        <ActionPanel>
          <Action title="Edit" onAction={() => push(<Editor />)} />
          <Action.Push title="Show" target={<Detail markdown="**Hello**" metadata={
            <Detail.Metadata><Detail.Metadata.Link title="Web" text="Example" target="https://example.com" /></Detail.Metadata>
          } />} />
        </ActionPanel>
      } />
    </Grid.Section>
  </Grid>;
}

function NestedActions() {
  const [title, setTitle] = useState("Waiting");
  const label = useContext(Title);
  return <ActionPanel>
    <ActionPanel.Section title={label}>
      <Action.Push title="Gallery" target={<Gallery />} shortcut={Keyboard.Shortcut.Common.New} />
      <ActionPanel.Submenu title="More" onOpen={() => setTitle("Ready")}>
        <Action.CopyToClipboard title={title} content="nested" />
      </ActionPanel.Submenu>
    </ActionPanel.Section>
    <Action.OpenInBrowser url="https://example.com" /><Action.Paste content="paste" /><Action.Open target="/tmp" />
    <Action.OpenWith path="/tmp" /><Action.ShowInFinder path="/tmp" /><Action.Trash paths={["/tmp/test"]} />
    <Action.CreateQuicklink quicklink={{ name: "Test", link: "https://example.com" }} /><Action.ToggleQuickLook />
  </ActionPanel>;
}

function View() {
  const [search, setSearch] = useState("");
  const [selected, select] = useReducer((_, value) => value, "-");
  const [filter, setFilter] = useCachedState("filter", "all");
  const { data: a } = usePromise(promise);
  const { data: b } = useCachedPromise(cached);
  const { data: c } = useFetch(process.env.FIXTURE_URL);
  const { data: d } = useExec(process.execPath, ["-e", 'process.stdout.write("exec")']);
  const title = useMemo(() => [a, b, c?.value, d?.trim(), search, selected, filter].join(":"), [a, b, c, d, search, selected, filter]);
  const change = useCallback(value => setSearch(value.toUpperCase()), []);
  const count = useRef(0);
  useEffect(() => { count.current++; }, []);
  return <Title.Provider value="Actions">
    <List isShowingDetail isLoading={!(a && b && c && d)} searchText={search} searchBarPlaceholder="Find" throttle
      onSearchTextChange={change} onSelectionChange={select} navigationTitle="Fixture"
      searchBarAccessory={<List.Dropdown value={filter} onChange={setFilter}><List.Dropdown.Section>
        <List.Dropdown.Item title="All" value="all" />
        <List.Dropdown.Item title="Some" value="some" />
      </List.Dropdown.Section></List.Dropdown>}>
      <List.EmptyView title="Empty" />
      <List.Section title="Results"><List.Item id="row" title={title} subtitle={String(count.current)}
        icon={{ source: Icon.CheckCircle, tintColor: Color.Green }}
        accessories={[{ icon: getFavicon("https://example.org") }, { icon: getAvatarIcon("A") }]}
        actions={<NestedActions />} detail={<List.Item.Detail markdown="Body" metadata={
          <List.Item.Detail.Metadata>
            <List.Item.Detail.Metadata.Label title="A" text="Label" />
            <List.Item.Detail.Metadata.Link title="B" text="Link" target="https://example.org" />
            <List.Item.Detail.Metadata.TagList title="Tags">
              <List.Item.Detail.Metadata.TagList.Item text="One" color={Color.Blue} />
            </List.Item.Detail.Metadata.TagList>
            <List.Item.Detail.Metadata.Separator />
          </List.Item.Detail.Metadata>
        } />} /></List.Section>
    </List>
  </Title.Provider>;
}

function Menu() {
  const [title, setTitle] = useState("Menu");
  return <MenuBarExtra title={title}>
    <MenuBarExtra.Section title="Controls">
      <MenuBarExtra.Submenu title="Clicks">
        <MenuBarExtra.Item title="Click" onAction={event => setTitle(event.type)} />
      </MenuBarExtra.Submenu>
    </MenuBarExtra.Section>
    <MenuBarExtra.Separator />
  </MenuBarExtra>;
}

function Database() {
  const { data, error, isLoading } = useSQL(process.env.FIXTURE_SQLITE, "SELECT value FROM sample");
  return <Detail isLoading={isLoading} markdown={error?.message ?? data?.[0]?.value} />;
}

async function afterClose() {
  await openCommandPreferences();
  assert.equal(getPreferenceValues().username, "ready");
  await closeMainWindow({ clearRootSearch: true, popToRootType: PopToRootType.Immediate });
  await new Promise(resolve => setTimeout(resolve, 5));
  await Clipboard.copy("after close");
  await popToRoot({ clearSearchBar: true });
  await showHUD("after pop");
}

function Actions() {
  return <List navigationTitle={getPreferenceValues().enabled ? "Enabled" : "Disabled"}>
    <List.Item title="Actions" quickLook={{ text: "preview" }} actions={
      <ActionPanel>
        <Action title="Preferences" onAction={openExtensionPreferences} />
        <Action.OpenInBrowser url="https://example.org/" onOpen={showHUD} />
        <Action.Open target="/tmp/file" application={{ name: "App", path: "/Applications/Test.app" }} />
        <Action.OpenWith path="/tmp/with" onOpen={showHUD} />
        <Action.Paste content={{ text: "paste" }} onPaste={content => showHUD(content.text)} />
        <Action.ShowInFinder path="/tmp/finder" onShow={showHUD} />
        <Action.Trash paths={["/tmp/a", "/tmp/b"]} onTrash={paths => showHUD(paths.join(","))} />
        <Action.CreateQuicklink quicklink={{ name: "Test", link: "https://example.org" }} />
        <Action.ToggleQuickLook />
        <Action.Push title="Inspect" target={<Detail markdown="details" />}
          onPush={() => showHUD("pushed")} onPop={() => showHUD("popped")} />
        <Action title="Toast" onAction={() => showToast({
          title: "Toast", primaryAction: { title: "Hide", onAction: toast => toast.hide() },
        })} />
      </ActionPanel>
    } />
  </List>;
}

async function run(props) {
  console.log("This log is not a JSON-RPC packet");
  assert.equal(props.arguments.query, "test");
  assert.equal(environment.extensionName, "fixture");
  assert.equal(environment.appearance, "light");
  assert.equal(environment.canAccess(AI), false);
  assert.equal(environment.canAccess(BrowserExtension), false);
  assert.deepEqual(await BrowserExtension.getTabs(), []);
  await assert.rejects(AI.ask("test"));
  assert.deepEqual(getPreferenceValues(), { enabled: false, required: "ok" });
  await Clipboard.copy("copied");
  assert.equal((await Clipboard.read()).text, "copied");
  assert.equal(await Clipboard.readText(), "copied");
  await Clipboard.paste({ text: "pasted" });
  await Clipboard.clear();
  assert.equal(await getSelectedText(), "selected");
  assert.equal((await getSelectedFinderItems())[0].path, "/tmp");
  assert.equal((await getApplications())[0].name, "App");
  await LocalStorage.clear();
  await LocalStorage.setItem("key", "value");
  assert.equal(await LocalStorage.getItem("key"), "value");
  await LocalStorage.removeItem("key");
  assert.deepEqual(await LocalStorage.allItems(), {});
  await LocalStorage.setItem("persist", "stored");
  const cache = new Cache({ namespace: "test" });
  let notification;
  const off = cache.subscribe((key, val) => { notification = [key, val]; });
  cache.set("key", "value");
  assert.deepEqual(notification, ["key", "value"]);
  assert.equal(cache.get("key"), "value");
  assert.ok(cache.has("key"));
  cache.remove("key");
  assert.deepEqual(notification, ["key", undefined]);
  cache.clear();
  assert.deepEqual(notification, [undefined, undefined]);
  off();
  cache.set("persist", "cached");
  let confirmed = false;
  await confirmAlert({
    title: "Confirm", message: "Message",
    primaryAction: { title: "Remove", style: Alert.ActionStyle.Destructive, onAction: () => { confirmed = true; } },
  });
  assert.equal(confirmed, true);
  const toast = await showToast({ style: Toast.Style.Animated, title: "Working" });
  toast.title = "Ready";
  toast.message = "Complete";
  toast.style = Toast.Style.Success;
  await toast.hide();
  await showHUD("Finished");
}

function client() {
  return new OAuth.PKCEClient({ providerName: "Test", redirectMethod: OAuth.RedirectMethod.Web });
}
async function authorize() {
  const pkce = client();
  const req = await pkce.authorizationRequest({ endpoint: "https://example.org/auth", clientId: "test", scope: "basic" });
  assert.equal(createHash("sha256").update(req.codeVerifier).digest("base64url"), req.codeChallenge);
  const { authorizationCode } = await pkce.authorize(req);
  assert.equal(authorizationCode, "granted");
  await pkce.setTokens({ access_token: "secret-token", refresh_token: "refresh", expires_in: 600, scope: ["abc", "def"] });
}

async function restart() {
  assert.equal(await LocalStorage.getItem("persist"), "stored");
  assert.equal(new Cache({ namespace: "test" }).get("persist"), "cached");
  const pkce = client();
  const token = await pkce.getTokens();
  assert.equal(token.accessToken, "secret-token");
  assert.equal(token.scope, "abc def");
  assert.equal(token.isExpired(), false);
  await pkce.removeTokens();
  assert.equal(await pkce.getTokens(), undefined);
}

async function handoff() {
  assert.equal(preferences.enabled.value, false);
  assert.equal(environment.canAccess(undefined), false);
  assert.equal(typeof WindowManagement.getWindowsOnActiveDesktop, "function");
  await assert.rejects(AI.experimental_decide({}), /unavailable/);
  await assert.rejects(BrowserExtension.getContent(), /unavailable/);
  await assert.rejects(launchCommand({ name: "unknown", type: LaunchType.UserInitiated }), /command/i);
  await assert.rejects(launchCommand({ name: "authorize", type: LaunchType.Background }), /foreground/);
  await updateCommandMetadata({ subtitle: "Test\tmetadata" });
  await launchCommand({ name: "receiver", type: LaunchType.UserInitiated, context: { key: 42 },
    arguments: { text: "argument" }, fallbackText: "fallback" });
  await popToRoot();
  await openCommandPreferences();
}

function Receiver(props) {
  assert.deepEqual(environment.launchContext, props.launchContext);
  assert.equal(environment.commandName, "receiver");
  assert.equal(getAccessToken().token, "fixture-token");
  return <Detail markdown={JSON.stringify(props)} metadata="Plain metadata" />;
}

function Picker() {
  const item = <List.Item title="Dates" icon={{ value: Icon.CheckCircle, tooltip: "Done" }} actions={
      <ActionPanel><Action.Push title="Choose" target={
        <Form searchBarAccessory={<Form.LinkAccessory text="Instructions" target="https://example.org/" />} actions={
          <ActionPanel>
            <Action.PickDate title="Choose Day" type={Action.PickDate.Type.Date}
              onChange={date => showHUD(date ? date.toISOString() : "Cleared")} />
            <Action.Pop title="Back" />
            <Action.CreateSnippet snippet={{ name: "Snippet", keyword: "test", text: "Text\nwith a tab\t" }} />
          </ActionPanel>
        }><Form.Description text="Choose a date" /></Form>
      } /></ActionPanel>
    } />;
  return List({ enableFiltering: true, onSearchTextChange() {}, children: [
    <List.Section key="empty" title="Empty Section" />, <List.Section key="data" title="Results">{item}</List.Section>,
  ] });
}

function Topics() {
  const [topic, setTopic] = useState("pending");
  return <List navigationTitle={topic} searchBarAccessory={
    <List.Dropdown storeValue defaultValue="recent" onChange={setTopic}>
      <List.Dropdown.Section title="Topics">
        <List.Dropdown.Item title="Best" value="best" />
        <List.Dropdown.Item title="Recent" value="recent" />
      </List.Dropdown.Section>
    </List.Dropdown>
  } />;
}

function Helpers() {
  const { value, setValue, isLoading } = useLocalStorage("counter", 0);
  async function increment() {
    if (process.platform === "darwin") assert.equal(await runAppleScript('return "ichorcast"'), "ichorcast");
    else await assert.rejects(runAppleScript('return "ichorcast"'));
    await setValue(value + 1);
    await showFailureToast(new Error("expected error"), { title: "Fixture failure" });
  }
  return <List isLoading={isLoading}>
    {List.EmptyView({ title: "Waiting" })}
    <List.Item title={String(value)} icon={getAvatarIcon("Ada Lovelace")}
      actions={<ActionPanel><Action title="Increment" onAction={increment} /></ActionPanel>} />
    <List.Item title="Progress" icon={getProgressIcon(0.25)} />
  </List>;
}

function Inactive() {
  updateCommandMetadata({ subtitle: "Inactive" });
  return null;
}

const commands = { view: View, menu: Menu, run, authorize, restart, sql: Database, helpers: Helpers, afterClose, actions: Actions,
  handoff, picker: Picker, inactive: Inactive, topics: Topics, gallery: () => Grid({ columns: 6 }) };
if (environment.commandName === "receiver") {
  commands.receiver = withAccessToken({ authorize: async () => "fixture-token" })(Receiver);
}
if (environment.commandName === "secure") {
  commands.secure = withAccessToken(OAuthService.github({ clientId: "fixture", scope: "read:user" }))(Receiver);
}
export default commands[environment.commandName];
