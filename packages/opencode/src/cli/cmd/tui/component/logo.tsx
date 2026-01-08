import { TextAttributes, RGBA } from "@opentui/core"
import { For } from "solid-js"

const LOGO_LEFT = [`●━━●  ●   `, `━━ ● ━━   `, `● ● ━━●   `]

const LOGO_RIGHT = [`█▀▀▀ █▀▀█ █▀▀█ ▀█▀ █▀▀█ █▀▀█  █▀▀█ █▀▀█ █▀▀▄ █▀▀`, `█▀▀  █▄▄█ █     █  █░░█ █▄▄▀  █    █░░█ █░░█ █▀▀`, `▀    ▀  ▀ ▀▀▀▀  ▀  ▀▀▀▀ ▀  ▀  ▀▀▀▀ ▀▀▀▀ ▀▀▀  ▀▀▀`]

const WHITE = RGBA.fromHex("#ffffff")
const GRAY = RGBA.fromHex("#888888")

export function Logo() {
  return (
    <box>
      <For each={LOGO_LEFT}>
        {(line, index) => (
          <box flexDirection="row" gap={1}>
            <text fg={GRAY} selectable={false}>
              {line}
            </text>
            <text fg={WHITE} attributes={TextAttributes.BOLD} selectable={false}>
              {LOGO_RIGHT[index()]}
            </text>
          </box>
        )}
      </For>
    </box>
  )
}
