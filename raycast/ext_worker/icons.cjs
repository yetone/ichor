"use strict";

// Keep the public enum values distinct from the rendering tokens. Extensions
// use the former as keys, persist them, and compare them with user settings.
const names = {
  Avocado: "avacado", Bubble: "speech-bubble", Clipboard: "copy-clipboard", Document: "blank-document",
  ExclamationMark: "important-01", Gear: "cog", Globe: "globe-01", Important: "important-01", Info: "info-01",
  LevelMeter: "signal-2", List: "app-window-list", Livestream: "livestream-01",
  LivestreamDisabled: "livestream-disabled-01", MemoryChip: "computer-chip", Message: "speech-bubble",
  QuestionMark: "question-mark-circle", Shield: "shield-01", Sidebar: "app-window-sidebar-right",
  Window: "app-window", TwoArrowsClockwise: "arrow-clockwise", EyeSlash: "eye-disabled",
  SpeakerArrowDown: "speaker-down", SpeakerArrowUp: "speaker-up", SpeakerSlash: "speaker-off",
  TextDocument: "blank-document", XmarkCircle: "x-mark-circle",
};

const symbols = `
person.badge.plus AddPerson
airplane Airplane AirplaneFilled
airplane.arrival AirplaneLanding
airplane.departure AirplaneTakeoff
airpods Airpods
alarm Alarm AlarmRinging
text.aligncenter AlignCentre
text.alignleft AlignLeft
text.alignright AlignRight
sportscourt AmericanFootball CricketBall Racket TennisBall SoccerBall
ferry Anchor Boat
macwindow AppWindow AppWindowActive Window
square.grid.2x2 AppWindowGrid2x2
square.grid.3x3 AppWindowGrid3x3
list.bullet.rectangle AppWindowList List
sidebar.left AppWindowSidebarLeft
sidebar.right AppWindowSidebarRight Sidebar
archivebox Archive
arrow.clockwise.circle ArrowCircleClockwise
arrow.counterclockwise.circle ArrowCircleCounterclockwise
arrow.clockwise ArrowClockwise TwoArrowsClockwise RotateClockwise
arrow.counterclockwise ArrowCounterClockwise RotateAntiClockwise
arrow.down ArrowDown
arrow.down.circle ArrowDownCircle
arrow.down.circle.fill ArrowDownCircleFilled
arrow.left ArrowLeft
arrow.left.circle ArrowLeftCircle
arrow.left.circle.fill ArrowLeftCircleFilled
arrow.left.arrow.right ArrowLeftRight ArrowsLeftRight
arrow.up.right ArrowNe
return ArrowReturn
arrow.right ArrowRight ArrowRightSidebar
arrow.right.circle ArrowRightCircle
arrow.right.circle.fill ArrowRightCircleFilled
arrow.up ArrowUp
arrow.up.circle ArrowUpCircle
arrow.up.circle.fill ArrowUpCircleFilled
arrow.up.arrow.down ArrowUpDown
arrow.down.right.and.arrow.up.left ArrowsContract ArrowsCompressWidth Minimize
arrow.up.left.and.arrow.down.right ArrowsExpand ArrowsExpandWidth Maximize
at AtSymbol
leaf Avocado Leaf Plant Tree
briefcase Backpack Briefcase Luggage
bandage BandAid Patch
building.columns Bank
banknote BankNote Coin Coins
chart.bar BarChart Leaderboard StackedBars1 StackedBars2 StackedBars3 StackedBars4
barcode BarCode
exclamationmark.triangle Barrier Warning TrafficCone
drop BathTub Droplets Humidity Raindrop
battery.100 Battery
battery.100.bolt BatteryCharging
battery.0 BatteryDisabled
bed.double Bed
bell Bell
bell.slash BellDisabled
bicycle Bike
binoculars Binoculars
hare Bird Paw
doc BlankDocument Document TextDocument
antenna.radiowaves.left.and.right Bluetooth Livestream Livestream02
bold Bold
bolt Bolt
bolt.slash BoltDisabled
book Book
bookmark Bookmark
shippingbox Box
brain Brain
arrow.triangle.branch Branch BranchToChild BranchToParent Branched GitBranch
paintbrush Brush PaintRoller
bubble.left Bubble Message SpeechBubble
ant Bug Germ
building.2 Building
list.bullet BulletPoints
scope BullsEye BullsEyeMissed Goal
lifepreserver Buoy
plus.forwardslash.minus Calculator PlusMinusDivideMultiply
calendar Calendar
camera Camera
car Car
square.stack CardsStacked Layers
cart Cart
opticaldisc Cd
viewfinder Center
checkmark Check Checkmark
checkmark.circle CheckCircle CheckDouble
checklist CheckList
checkmark.seal CheckRosette
crown ChessPiece Crown
chevron.down ChevronDown ChevronDownSmall
chevron.left ChevronLeft ChevronLeftSmall
chevron.right ChevronRight ChevronRightSmall
chevron.up ChevronUp ChevronUpSmall
chevron.up.chevron.down ChevronUpDown
circle Circle CircleProgress
circle.slash CircleDisabled
ellipsis.circle CircleEllipsis
circle.fill CircleFilled CircleProgress100
circle.lefthalf.filled CircleProgress25 CircleProgress50 CircleProgress75 Contrast
clear ClearFormatting Eraser
doc.on.clipboard Clipboard CopyClipboard
clock Clock
cloud Cloud
cloud.bolt CloudLightning
cloud.rain CloudRain
cloud.snow CloudSnow
cloud.sun CloudSun
chevron.left.forwardslash.chevron.right Code CodeBlock
gearshape Cog Gear
command CommandSymbol
location Compass
cpu ComputerChip MemoryChip
creditcard CreditCard Wallet
crop Crop
bitcoinsign.circle Crypto
square.dashed DashedBorder
doc.badge.minus DeleteDocument
desktopcomputer Desktop Monitor
display.2 Devices
waveform.path.ecg Dna Heartbeat
doc.on.doc DocsStacked Duplicate
smallcircle.filled.circle Dot
arrow.down.circle Download
line.3.horizontal DragHandle Menu MenuSmall
headphones Earphones Headphones
pencil EditShape Pencil
eject Eject
ellipsis Ellipsis EllipsisVertical
face.smiling Emoji EmojiSad
envelope Envelope
exclamationmark.circle ExclamationMark Exclamationmark Important Important02 Important03
exclamationmark.2 Exclamationmark2
exclamationmark.3 Exclamationmark3
eye Eye
eye.slash EyeDisabled EyeSlash
eyedropper EyeDropper
person Female Male Person
film FilmStrip Popcorn
line.3.horizontal.decrease.circle Filter
magnifyingglass Find Finder MagnifyingGlass
touchid Fingerprint
flag Flag
folder Folder
figure.walk Footprints
forward Forward
forward.fill ForwardFilled
pencil.tip FountainTip
chart.bar.fill FullSignal LevelMeter Signal0 Signal1 Signal1Of3 Signal2 Signal2Of3 Signal3 Signal3Of3
gamecontroller GameController
speedometer Gauge
mappin Geopin
gift Gift
eyeglasses Glasses
globe Globe Globe02 Globe03
hammer Hammer
externaldrive HardDrive MemoryStick
externaldrive.badge.xmark HardDriveXMark
number Hashtag
textformat.size Heading
heart Heart
heart.slash HeartDisabled
highlighter Highlight
hourglass Hourglass
house House
photo Image
info.circle Info Info02
italic Italics
key Key
keyboard Keyboard
testtube.2 LabFlask TestTube
lightbulb Lamp Lamp2 LightBulb
lightbulb.slash LightBulbOff
chart.xyaxis.line LineChart
link Link Quicklink
antenna.radiowaves.left.and.right.slash LivestreamDisabled
lock Lock
lock.slash LockDisabled
lock.open LockUnlocked
rectangle.portrait.and.arrow.right Logout
bus Lorry Train
textformat.abc Lowercase
laptopcomputer Macbook
minus.magnifyingglass MagnifyingGlassMinus
plus.magnifyingglass MagnifyingGlassPlus
map Map
theatermasks Mask
rosette Medal Rosette
cross.case MedicalSupport
megaphone Megaphone
mic Microphone
mic.slash MicrophoneDisabled
minus Minus
minus.circle MinusCircle
minus.circle.fill MinusCircleFilled
iphone Mobile
moon Moon MoonDown MoonUp Moonrise
mountain.2 Mountain
computermouse Mouse
arrow.up.and.down.and.arrow.left.and.right Move
cup.and.saucer Mug MugSteam
multiply Multiply
music.note Music
network Network
doc.badge.plus NewDocument
folder.badge.plus NewFolder
list.number NumberList
arrow.up.forward.app OpenInWindow
paperclip Paperclip
text.alignleft Paragraph ShortParagraph Text
pause Pause
pause.fill PauseFilled
square.and.pencil PencilSquare
person.circle PersonCircle
person.text.rectangle PersonLines
phone Phone
phone.arrow.up.right PhoneRinging
chart.pie PieChart
pills Pill
pin Pin Tack
pin.slash PinDisabled TackDisabled
fork.knife PizzaSlice
play Play
play.fill PlayFilled
powerplug Plug
plus Plus
plus.circle PlusCircle
plus.circle.fill PlusCircleFilled
plus.square PlusSquare PlusTopRightSquare
cursorarrow Pointer
power Power
printer Print
questionmark.circle QuestionMark QuestionMarkCircle
quote.bubble QuotationMarks QuoteBlock
square.stack.3d.up RaycastLogoNeg RaycastLogoPos
doc.text Receipt
arrow.uturn.right Redo
person.badge.minus RemovePerson
repeat Repeat
arrow.triangle.2.circlepath Replace ReplaceOne
arrowshape.turn.up.left Reply
backward Rewind
backward.fill RewindFilled
sparkles Robot Stars StarsSquare
paperplane Rocket
dot.radiowaves.left.and.right Rss
ruler Ruler
square.and.arrow.down SaveDocument
slider.horizontal.3 SettingsSlider
shield Shield Shield02 Shield03 Shield04
shuffle Shuffle
signature Signature
scissors Snippets
snowflake Snowflake
speaker Speaker SpeakerOn
speaker.wave.1 SpeakerDown SpeakerLow SpeakerArrowDown
speaker.wave.3 SpeakerHigh SpeakerUp SpeakerArrowUp
speaker.slash SpeakerOff SpeakerSlash
bubble.left.fill SpeechBubbleActive SpeechBubbleImportant
ellipsis.rectangle SquareEllipsis
star Star
star.circle StarCircle
star.slash StarDisabled
star.fill StarFilled
stethoscope Stethoscope
stop Stop
stop.fill StopFilled
stopwatch Stopwatch
bag Store
strikethrough StrikeThrough
sun.max Sun
sunrise Sunrise
paintpalette Swatch
switch.2 Switch
syringe Syringe
tag Tag
thermometer Temperature
terminal Terminal
character.cursor.ibeam TextCursor TextInput TextSelection
hand.thumbsdown ThumbsDown
hand.thumbsdown.fill ThumbsDownFilled
hand.thumbsup ThumbsUp
hand.thumbsup.fill ThumbsUpFilled
ticket Ticket
flashlight.on.fill Torch
trash Trash
tray Tray
trophy Trophy
person.2 TwoPeople
umbrella Umbrella
underline Underline
arrow.uturn.left Undo
square.and.arrow.up Upload
textformat Uppercase
video Video Video2
video.slash VideoDisabled
wand.and.stars Wand
waveform Waveform
dumbbell Weights
wifi Wifi
wifi.slash WifiDisabled
wind Wind Wind0 Wind1 Wind2 Windsock
rectangle.bottomhalf.filled WindowBottomCenter WindowBottomLeft WindowBottomRight
rectangle.center.inset.filled WindowCenter
rectangle.split.2x1 WindowLayout
rectangle.lefthalf.filled WindowMiddleLeft
rectangle.righthalf.filled WindowMiddleRight
rectangle.tophalf.filled WindowTopCenter WindowTopLeft WindowTopRight
wrench Wrench WrenchDisabled
wrench.and.screwdriver WrenchScrewdriver
applewatch WristWatch
xmark.circle XMarkCircle XmarkCircle XMarkCircleHalfDash
xmark.circle.fill XMarkCircleFilled
xmark.square XMarkTopRightSquare
xmark Xmark
`;
const Icon = {};
const tokens = new Map();
for (const line of symbols.trim().split("\n")) {
  const [symbol, ...keys] = line.split(" ");
  for (const key of keys) {
    const id = names[key] || key.replace(/[A-Z]/g, s => "-" + s.toLowerCase()).slice(1)
      .replace(/([a-z])(\d+)/g, "$1-$2").replace(/-of-/g, "-").replace(/(\d)x-/g, "$1x");
    Icon[key] = id + "-16";
    tokens.set(Icon[key], "@sf:" + symbol);
  }
}
for (let i = 0; i < 100; i++) {
  const id = String(i).padStart(2, "0");
  Icon["Number" + id] = "number-" + id + "-16";
  tokens.set("number-" + id + "-16", "@sf:" + i + ".circle");
}
module.exports = { Icon, tokens };
