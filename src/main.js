import './style.css'
import './starfield.js'
import './three_body.js'

// Content, add stuff here for the future

const games = [
  {
    name: 'Monster Mash',
    meta: 'Made in 7 days · EuroJam 2025',
    text: 'Made in 7 days for EuroJam 2025, I was the main programmer for this project. With our team, we created a 2 key rhythm game with maps showcasing different cultures throughout Europe. It was a very fun project with great songs!',
    href: 'https://www.roblox.com/games/102349291901638/Monster-Mash-EuroJam-2025',
    image: '/images/monster_mash.png',
  },
  {
    name: 'Karting Madness',
    meta: 'Made in 24 hours · Do Big Studios Game Jam',
    text: 'Originally made in just 24 hours for the Do Big Studios Game Jam, I was the main programmer for this project. Our team and I created a special racing game with karts, with the ability to open crates and customizing your kart parts to change its properties and color. After the game jam, we updated it to host better maps, better customization, better UI and so much more.',
    href: 'https://www.roblox.com/games/105646032735147/Karting-Madness',
    image: '/images/karting_madness.png',
  },
  {
    name: 'Xenolingo',
    meta: 'Made in 3 days · Developer Challenge 2026',
    text: 'Made in 3 days for Developer Challenge 2026, I was the main programmer for this project. With our team, we decided to create a “Duolingo” inspired project. In this game, the player uses a translator puzzle to communicate with aliens and progress through the game.',
    href: 'https://www.roblox.com/games/70896907456112/Xenolingo',
    image: '/images/xenolingo.png',
  },
  {
    name: 'Stash The Cash',
    meta: 'Made in 3 days · Inspire 2026',
    text: 'Made in 3 days for Inspire 2026, I was the main programmer for this project. With our team, we decided to take on an unique idea for the theme “Winning is just the beginning”. In this game, the player wins a large sum of cash, and tries to hide the cash from inspection by agents just in time.',
    href: 'https://www.roblox.com/games/76434952473519/Stash-The-Cash',
    image: '/images/stash_the_cash.jpg',
  },
  {
    name: 'Tuneooki',
    meta: 'Never released',
    text: 'Tuneooki was a Roblox performance DAW / Music Maker project, that aimed to play any scale and key, and acted similar to a performance DAW, like Garage Band. Unfortunately it never really saw the light of day, even though I really enjoyed working on it, and it was quite capable.',
    href: null,
    image: '/images/tuneooki.png',
  },
]

const plugins = [
  {
    name: 'Ribbon Tab Builder',
    text: 'An easy to use plugin for creating custom tabs for the Ribbon. This plugin allows the user to insert far more control types to their custom tabs on the Ribbon than what Roblox Studio natively allows, and all within an easy to use interface! Its interface also allows the user to preview the controls before even exporting the data.',
    href: 'https://devforum.roblox.com/t/ribbon-tab-builder-an-easy-to-use-plugin-for-creating-custom-tabs-for-the-ribbon/4037351',
  },
  {
    name: 'Input Action System Manager',
    text: 'This is a plugin which allows you to manage your input related instances in your Roblox projects. It tracks your input instances and even allows you to create/update them with custom default properties.',
    href: 'https://devforum.roblox.com/t/input-action-system-manager-a-lightweight-easy-to-use-manager-plugin-for-the-input-action-system/3866737',
  },
]

const FUSION = '<a class="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent" href="https://elttob.uk/Fusion/0.3/" target="_blank" rel="noopener">Elttob’s Fusion 3.0</a>'
const REACT_LUAU = '<a class="text-accent underline decoration-accent/40 underline-offset-2 hover:decoration-accent" href="https://github.com/Roblox/react-luau" target="_blank" rel="noopener">React-luau</a>'

const oss = [
  {
    name: 'Plugin Essentials',
    html: `A library meant to provide pre-made components with an easy-to-use API to build plugins consistent with Roblox Studio's design. It is based on ${FUSION}.`,
    href: 'http://devforum.roblox.com/t/pluginessentials-fusion-components-meant-to-speed-up-the-development-of-roblox-plugins/3503805',
  },
  {
    name: 'Fusion Foundation',
    html: `A port of Roblox’s Foundation library which is used to render the UI components that you see across the entire Roblox ecosystem. Originally written in ${REACT_LUAU}, I ported it to ${FUSION}.`,
    href: 'https://devforum.roblox.com/t/fusion-foundation-a-fusion-port-of-robloxs-foundation-library-used-to-create-native-components/4706377',
  },
  {
    name: 'Class++',
    html: 'This is a library meant for allowing users to create classes and objects easier in Luau. Its syntax and features are very similar to other object oriented languages such as C++ and Java. Though, it has been mostly superseded by classes being implemented in Luau itself.',
    href: 'https://tenebrisnoctua.github.io/ClassPP/2.0/',
  },
  {
    name: 'StructU',
    html: 'This is a library that allows users to create low-level struct objects in Luau. Its implementation is simple, and is platform independent. It is also pretty fast.',
    href: 'https://github.com/TenebrisNoctua/StructU',
  },
  {
    name: 'Luwow',
    html: 'This project is an effort to create reusable components to build applications, tools, and games with the Luau programming language. While I wasn’t the one who created it, I am one of the major contributors who brought some features to its engine. If you wish to develop applications or games outside of the Roblox platform while using the same (Luau) language, give it a shot.',
    href: 'https://github.com/Luwow-Project',
  },
]

// Rendering

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')

document.querySelector('#games-list').innerHTML = games
  .map((g, i) => {
    const flip = i % 2 === 0
    const link = g.href
      ? `<a class="btn btn-primary" href="${g.href}" target="_blank" rel="noopener">Play it! ↗</a>`
      : `<span class="btn btn-ghost cursor-default opacity-60">Unreleased</span>`
    const visual = `
      <div class="relative aspect-video overflow-hidden bg-gradient-to-br from-surface2 to-surface">
        <span class="absolute inset-0 flex items-center justify-center px-6 text-center text-2xl font-extrabold text-muted/60">${g.name}</span>
        <img src="${import.meta.env.BASE_URL}${g.image.replace(/^\//, '')}" alt="${g.name} screenshot" loading="lazy" referrerpolicy="no-referrer"
             class="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
             onerror="this.remove()" />
      </div>`
    const frame = (inner) => `
      <div class="${flip ? 'md:order-1' : ''} group overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/30 transition hover:-translate-y-1 hover:border-accent">
        ${inner}
      </div>`
    const media = g.href
      ? frame(`<a href="${g.href}" target="_blank" rel="noopener" class="block">${visual}</a>`)
      : frame(visual)

    return `
    <article id="${slug(g.name)}" class="grid items-center gap-10 ${flip ? 'md:grid-cols-[1.5fr_1fr]' : 'md:grid-cols-[1fr_1.5fr]'} md:gap-16">
      <div class="${flip ? 'md:order-2' : ''}">
        <h3 class="font_header text-4xl md:text-5xl">${g.name}</h3>
        <p class="mt-4 max-w-lg text-muted">${g.text}</p>
        <div class="mt-8 flex flex-wrap items-center gap-3">${link}</div>
      </div>
      ${media}
    </article>`
  })
  .join('')

const card = (title, body, href, label) => `
  <article class="flex flex-col rounded-2xl border border-line bg-surface/80 p-6 transition hover:-translate-y-0.5 hover:border-accent">
    <h3 class="font_medium text-xl">${title}</h3>
    <p class="mt-3 flex-1 text-sm leading-relaxed text-muted">${body}</p>
    <a class="mt-5 inline-flex w-fit items-center gap-1 text-sm font_medium text-accent hover:underline" href="${href}" target="_blank" rel="noopener">${label} ↗</a>
  </article>`

document.querySelector('#plugins-list').innerHTML = plugins
  .map((p) => card(p.name, p.text, p.href, 'Check it out'))
  .join('')

document.querySelector('#oss-list').innerHTML = oss
  .map((p) => card(p.name, p.html, p.href, 'Check it out'))
  .join('')
