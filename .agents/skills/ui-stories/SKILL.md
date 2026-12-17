---
name: ui-stories
description: Storybook stories, story tests and MDX docs for packages/ui and packages/ui-patterns components. Use when adding or changing any *.stories.tsx or *.docs.mdx file, or when adding a component to ui or ui-patterns.
---

# UI Stories

Stories live next to their component in `packages/ui/src` or `packages/ui-patterns/src` and are served by `apps/storybook`.

## Files

For a component named `COMPONENT`:

| File                               | Purpose                                                   |
| ---------------------------------- | --------------------------------------------------------- |
| `COMPONENT.stories.tsx`            | Development stories: controls, edge cases and story tests |
| `COMPONENT.docs.mdx`               | Documentation page                                        |
| `stories/<kebab-name>.stories.tsx` | Documentation stories, one story per file                 |

- Write only one documentation story per file so the source snippet shown in the docs page is correct.
- `apps/storybook/.storybook/main.ts` only picks up `*.stories.@(ts|tsx)` and `*.docs.mdx` files under `packages/ui/src` and `packages/ui-patterns/src`. A file with another name or location silently won't appear.
- Run Storybook with `pnpm dev:storybook` (http://localhost:6006).
- Story text is user-facing: follow the `copywriting` skill and use realistic copy, not placeholders like "Do something".

## Titles

| Story kind    | Title                            | Example                                |
| ------------- | -------------------------------- | -------------------------------------- |
| Development   | `PREFIX/COMPONENT`               | `UI Patterns/Admonition`               |
| Documentation | `PREFIX/COMPONENT/Documentation` | `UI Patterns/Admonition/Documentation` |

`PREFIX` is `UI` for `ui` and `UI Patterns` for `ui-patterns`.

Documentation stories need the `/Documentation` suffix. Story IDs are built from the title and the export name, so a documentation story `Action` under the development title would collide with the development story `Action` and Storybook fails on duplicate IDs.

## Writing a development story

- Import `preview` from `config/storybook/preview` and build the meta with `preview.meta(...)`. Stories created with `meta.story(...)` can then have tests attached with `.test()`.
- Set `component` in the meta so Storybook can infer `argTypes` from the props, unless a story needs args that aren't props of the component, such as a label for a `ReactNode` slot. With `component` set, Storybook rejects those args with a type error.
- Set the `a11y.test` parameter to `error` so accessibility violations fail the tests.
- Exclude from the controls the props that are optional and can't be easily edited, usually props that accept a `ReactNode`, plus `className` and `asChild`.
- Give required props default values in `args`.
- Give required `ReactNode` props such as `children` a default text value, and set their `argTypes` control to `text` so they're easy to edit.
- When a prop other than `children` accepts a `ReactNode` (for example an icon or actions), add a story for it that renders a realistic value, exposing any text it needs as an extra `text` control.

Example:

```tsx
import preview from "config/storybook/preview";
import { Button } from "ui";
import { Admonition } from "./Admonition";

const meta = preview.meta({
  title: "UI Patterns/Admonition",
  parameters: {
    a11y: {
      test: "error",
    },
    controls: {
      exclude: ["children", "actions", "childProps", "icon", "className"],
    },
  },
  argTypes: {
    description: {
      control: "text",
    },
  },
  args: {
    title: "OAuth Server is disabled",
    description:
      "Enable OAuth Server to make your project act as an identity provider for third-party applications.",
  },
});

export const Basic = meta.story({
  render: (props) => <Admonition {...props} />,
});

export const Action = meta
  // Declare a story specific arg that is not an Admonition prop
  .type<{ args: { actionLabel: string } }>()
  .story({
    argTypes: {
      actionLabel: {
        control: "text",
      },
    },
    args: {
      actionLabel: "Do something",
    },
    render: ({ actionLabel, ...props }) => (
      <Admonition {...props} actions={<Button>{actionLabel}</Button>} />
    ),
  });
```

## Writing tests for development stories

Attach tests to development stories with `.test()`. Tests are tagged `_test` and are hidden from the production Storybook build.

- Use story tests for behavior that needs a rendered component in a real browser: focus, keyboard interaction, event handlers, accessible names.
- Keep pure logic and non-visual behavior in the component's Vitest file (`COMPONENT.test.tsx`).
- Pass callbacks as `fn()` in `args` so tests can assert on them through `args`.
- Prefer role-based queries (`canvas.findByRole('button', { name: 'Save' })`).
- Run story tests with `pnpm --filter supabase-storybook test`.

Example, inside `Button.stories.tsx`:

```tsx
import preview from "config/storybook/preview";
import { expect, fn } from "storybook/test";
import { Button } from "./Button";

const meta = preview.meta({
  title: "UI/Button",
  component: Button,
  parameters: {
    a11y: {
      test: "error",
    },
    controls: {
      exclude: [
        "icon",
        "iconLeft",
        "iconRight",
        "asChild",
        "className",
        "overlay",
        "onClick",
      ],
    },
  },
  argTypes: {
    children: {
      control: "text",
    },
  },
  args: {
    children: "Save changes",
    onClick: fn(),
  },
});

export const FocusableWhenDisabled = meta.story({
  args: {
    children: "Save",
    disabled: true,
    focusableWhenDisabled: true,
    onClick: fn(),
  },
  render: (props) => <Button {...props} />,
});

FocusableWhenDisabled.test(
  "can be focused when disabled",
  async ({ canvas, userEvent }) => {
    await userEvent.tab();
    await expect(
      await canvas.findByRole("button", { name: "Save" }),
    ).toHaveFocus();
  },
);

FocusableWhenDisabled.test(
  "does not call onClick when disabled",
  async ({ args, canvas, userEvent }) => {
    await userEvent.click(await canvas.findByRole("button", { name: "Save" }));
    await expect(args.onClick).not.toHaveBeenCalled();
  },
);
```

## Writing a documentation story

- Import `preview` from `config/storybook/preview`.
- Use the `PREFIX/COMPONENT/Documentation` title (see [Titles](#titles)).
- Set the `a11y.test` parameter to `error`.
- Hide all controls with `controls: { include: [] }`, and don't set `args` or `argTypes`: documentation stories show a fixed, copyable example.
- Write the props inline in the JSX so the source snippet in the docs is complete.
- Declare the `props` parameter of `render` even though it's unused. Without it, Storybook generates a broken source snippet.

Example (`stories/action.stories.tsx`):

```tsx
import preview from "config/storybook/preview";
import { Button } from "ui";
import { Admonition } from "../Admonition";

const meta = preview.meta({
  title: "UI Patterns/Admonition/Documentation",
  parameters: {
    a11y: {
      test: "error",
    },
    controls: {
      include: [],
    },
  },
});

export const Action = meta.story({
  render: (props) => (
    <Admonition
      title="OAuth Server is disabled"
      layout="horizontal"
      description="Enable OAuth Server to make your project act as an identity provider for third-party applications."
      actions={<Button>OAuth Server settings</Button>}
    />
  ),
});
```

## Writing the documentation

- Use only documentation stories in `COMPONENT.docs.mdx`, never development stories.
- Open with a simple story that shows basic usage.
- Follow it with a `## Usage` section that shows the import and a minimal snippet, then an `## Examples` section with one `###` subsection per documentation story.
- Explain when to use each variant or option, not only what it does.

Example:

````mdx
import { Canvas, Meta } from "@storybook/addon-docs/blocks";
import { Basic } from "./stories/basic.stories";
import { Variants } from "./stories/variants.stories";

<Meta title="UI/Button" />

# Button

Triggers an action or event, such as submitting a form or opening a dialog.

<Canvas of={Basic} />

## Usage

```tsx
import { Button } from "ui";
```

```tsx
<Button variant="primary">Save changes</Button>
```

## Examples

### Variants

Pick the variant based on the importance and intent of the action. Use `primary` sparingly, and `danger` for destructive actions.

<Canvas of={Variants} />
````
