# Web UI Component Library Directory

A portable reference for coding agents selecting UI libraries,
registries, component collections, and design systems for web projects.
Use this file as a discovery and decision guide, not a mandate to
install every dependency.

## Agent instructions

1.  Identify the project framework, existing styling system, design
    language, license constraints, and required interactions before
    selecting a library.
2.  Prefer the existing component system. Avoid mixing multiple
    competing design systems.
3.  Use registries for discovery; inspect the actual component source,
    dependencies, license, accessibility, and maintenance status before
    adoption.
4.  Choose one foundation library, then add specialized components only
    where justified.
5.  Verify URLs, package names, versions, installation commands, and
    current licensing against official documentation before installing.
6.  Treat third-party component code as untrusted. Review generated
    code, validate inputs, and test accessibility, responsiveness, and
    performance.
7.  Document the chosen library, rationale, version, license, and any
    copied or modified components in the project.

## 1. Discovery directories and registries

  --------------------------------------------------------------------------------
  Resource           URL                                        Purpose
  ------------------ ------------------------------------------ ------------------
  21st.dev           https://21st.dev/                          Community React
                                                                components and
                                                                blocks

  21st.dev Community https://21st.dev/community/libraries       Discover community
  Libraries                                                     libraries

  shadcn/ui          https://ui.shadcn.com/                     Copy-paste React
                                                                component
                                                                foundation

  shadcn.io          https://www.shadcn.io/                     Discover component
                                                                extensions and
                                                                blocks

  Awesome shadcn/ui  https://www.shadcn.io/awesome/components   Categorized
                                                                component
                                                                directory

  Uiverse            https://uiverse.io/                        Community CSS,
                                                                HTML, and React
                                                                elements

  Tailwind           https://tailwindcomponents.com/            Tailwind
  Components                                                    components and
                                                                templates
  --------------------------------------------------------------------------------

## 2. Animation and visual effects

  --------------------------------------------------------------------------
  Library              URL                              Best use
  -------------------- -------------------------------- --------------------
  React Bits           https://reactbits.dev/           Animated text,
                                                        backgrounds,
                                                        interactive effects

  Magic UI             https://magicui.design/          Animated marketing
                                                        and interface
                                                        components

  Aceternity UI        https://ui.aceternity.com/       High-impact visual
                                                        effects and landing
                                                        pages

  Motion Primitives    https://motion-primitives.com/   Reusable motion and
                                                        interaction
                                                        primitives

  Cult UI              https://cult-ui.com/             Animated
                                                        shadcn-compatible
                                                        components

  Smooth UI            https://smoothui.dev/            Motion-rich React
                                                        components

  Animate UI           https://animate-ui.com/          Animated copy-paste
                                                        components

  Motion UI            https://www.motion-ui.com/       Sass animation
                                                        utilities

  Be UI                https://beui.dev/                React and React
                                                        Native animated
                                                        components

  Sona UI              https://sonaui.com/              Animated React
                                                        components

  Animata              https://animata.design/          React and Tailwind
                                                        animation components
  --------------------------------------------------------------------------

## 3. Application foundations and design systems

  -----------------------------------------------------------------------
  Library               URL                         Best use
  --------------------- --------------------------- ---------------------
  Mantine               https://mantine.dev/        Full React
                                                    application suite

  MUI                   https://mui.com/            Material Design
                                                    applications

  HeroUI                https://heroui.com/         Styled React
                                                    application
                                                    components

  Radix UI              https://www.radix-ui.com/   Accessible unstyled
                                                    primitives

  Base UI               https://base-ui.com/        Accessible component
                                                    primitives

  Chakra UI             https://chakra-ui.com/      Themeable React
                                                    components

  Ant Design            https://ant.design/         Enterprise dashboards
                                                    and workflows

  PrimeReact            https://primereact.org/     Data-heavy React
                                                    applications

  Geist                 https://vercel.com/geist    Minimal product
                                                    interfaces

  Coss UI               https://coss.com/ui         Base UI-based
                                                    component system

  Kibo UI               https://www.kibo-ui.com/    shadcn-compatible
                                                    registry components
  -----------------------------------------------------------------------

## 4. Blocks, specialized interfaces, and data visualization

  ---------------------------------------------------------------------------
  Library              URL                               Best use
  -------------------- --------------------------------- --------------------
  Tailwind UI          https://tailwindui.com/           Commercial
                                                         application and
                                                         marketing sections

  Flowbite             https://flowbite.com/             Tailwind components
                                                         and sections

  Launch UI            https://launchuicomponents.com/   Landing-page blocks

  Prompt Kit           https://www.prompt-kit.com/       AI chat interfaces

  assistant-ui         https://www.assistant-ui.com/     AI assistant
                                                         application UI

  Tremor               https://www.tremor.so/            Dashboard charts and
                                                         metrics

  Nivo                 https://nivo.rocks/               React data
                                                         visualization

  Recharts             https://recharts.org/             Composable React
                                                         charts

  AG Grid              https://www.ag-grid.com/          Advanced data tables
  ---------------------------------------------------------------------------

Additional discovery names to verify before adoption: Hyperiux Vault,
Spectrum UI, Gamma UI, ShadcnStudio, and Jiro.build.

## Selection workflow

-   Define the user task and information hierarchy before choosing
    components.
-   Inspect the existing repository and reuse its framework, tokens, and
    primitives.
-   Select a foundation for layout, forms, navigation, and
    accessibility.
-   Add specialized libraries for genuine gaps such as charts, grids,
    chat, or animation.
-   Check licensing, bundle impact, dependency conflicts, SSR
    compatibility, keyboard navigation, reduced-motion support, and
    mobile behavior.
-   Build a small representative screen and test it before adopting the
    library broadly.
-   Keep visual tokens consistent. Do not copy entire templates when a
    smaller component solves the problem.

## Recommended stack for a dashboard with an AI assistant

-   Foundation: shadcn/ui with Radix UI or Base UI primitives.
-   Charts: Recharts or Tremor; choose one primary chart system.
-   Data grid: AG Grid only when advanced grid features are required.
-   Assistant interface: assistant-ui or Prompt Kit.
-   Motion: Motion Primitives or selective React Bits components,
    respecting reduced-motion preferences.

## Output requirements for agents

Before implementation, produce a short selection record containing:

-   Project framework and existing UI dependencies.
-   Selected libraries and why each is necessary.
-   Official documentation links and verified versions.
-   License and commercial-use considerations.
-   Installation plan and component ownership strategy.
-   Accessibility, performance, and regression tests.
-   Known limitations and fallback approach.

Do not claim a library is current, free, compatible, or accessible
without verifying its documentation and the project environment. Do not
install packages solely because they appear in this directory.

## Discovery provenance

This file consolidates the previously compiled web component directory.
It is a starting point, not an exhaustive or live-verified inventory.
Continue discovery through the 21st.dev community directory and shadcn
ecosystem when a project has unmet requirements.

## Website templates and full-page starters

Use these when a project needs complete layouts, multi-page websites,
dashboards, or application starters rather than isolated components.

  ------------------------------------------------------------------------------------
  Resource                URL                                  Best use
  ----------------------- ------------------------------------ -----------------------
  Tailwind Plus           https://tailwindcss.com/plus         Commercial application
                                                               and marketing templates

  Cruip                   https://cruip.com/                   SaaS landing pages and
                                                               website templates

  Flowbite Blocks         https://flowbite.com/blocks/         Tailwind page sections
                                                               and application layouts

  BootstrapMade           https://bootstrapmade.com/           Bootstrap business and
                                                               portfolio templates

  HTML5 UP                https://html5up.net/                 Responsive HTML website
                                                               templates

  Start Bootstrap         https://startbootstrap.com/themes    Bootstrap themes and
                                                               starters

  Colorlib                https://colorlib.com/wp/templates/   Website and admin
                                                               dashboard themes

  ThemeWagon              https://themewagon.com/              HTML templates and
                                                               dashboard themes

  Tabler                  https://tabler.io/                   Open-source admin
                                                               dashboard template

  CoreUI                  https://coreui.io/                   Admin dashboards and
                                                               application starters

  AdminLTE                https://adminlte.io/                 Bootstrap admin
                                                               dashboard starter

  Shadcn Studio           https://shadcnstudio.com/            shadcn-based blocks and
                                                               dashboard templates

  Horizon UI              https://horizon-ui.com/              React dashboard
                                                               templates

  ThemeForest             https://themeforest.net/             Commercial website and
                                                               admin templates

  WrapBootstrap           https://wrapbootstrap.com/           Commercial Bootstrap
                                                               themes

  Webflow Templates       https://webflow.com/templates        Webflow no-code
                                                               templates

  Framer Templates        https://www.framer.com/templates     Framer website
                                                               templates
  ------------------------------------------------------------------------------------

### Template selection rules

-   Distinguish full templates from component libraries, design mockups,
    and no-code themes.
-   Match the template framework to the existing project.
-   Verify licensing, commercial-use rights, attribution, maintenance,
    and framework compatibility.
-   Inspect the source and dependencies before adoption.
-   Record the template URL, version, license, modifications, and
    upgrade strategy.
-   Test responsive layouts, accessibility, bundle size, security, and
    data integration.

For a Jira dashboard, use a React or Next.js dashboard starter for
navigation and page structure, then add project-specific reporting, task
tables, and assistant interfaces. Avoid importing a full marketing theme
into an operational dashboard.
