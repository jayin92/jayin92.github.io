---
title: "From Hexo to Hugo"
description: "Why I chose Hugo, and the problems I ran into (and solved) while moving from Hexo to Hugo"
date: 2021-05-12T22:28:44+08:00
keywords: "Hexo, Hugo, migration, tutorial"
tags: ["Computer Science", "Tutorial", "Hugo"]
tldr: Hugo is great
katex: true
outline: true
aiTranslated: true
draft: false
---

<!-- 
1. why move to hugo
2. step to set-up a blog in hugo
   1. theme
   2. adjust theme
   3. Katex
   4. import noto sans CJK TC
   5. deploy (travis CI)
   6. google analytics
   7. google search console
3. thoughts 
-->


## Why I moved from Hexo to Hugo

Since I started this blog, I had always used [Hexo](https://hexo.io/) as the framework. But I ran into a few problems:

1. Hexo uses Node.js to generate the static pages: this makes the package dependencies on different devices really hard to solve (mainly because of `package.json`, but maybe it's only hard because I don't know Node.js well). It also made it hard to write on different devices, so I updated the blog really rarely.
2. You easily end up with the same theme as others: I used the [NexT theme](https://github.com/theme-next/hexo-theme-next) for Hexo before. From what I have seen, about 60% to 70% of the people using Hexo use this theme. So my blog had no personal style, and visitors would find it boring.
3. GitHub kept telling me that the packages in my repo had security vulnerabilities, or opened PRs to update them: this is a good thing, because it means that someone is maintaining the packages, but it's annoying to see a GitHub notification every time.
   
{{<figure src="/image/to-hugo-github-alert.png" title="All kinds of security vulnerabilities and update PRs">}}
4. Hexo generates pages slowly: I don't have many posts, so I can't feel it, but people online all say that once a blog has around 100 posts, generating the pages can take about 20 seconds.

Moving to Hugo solves all of these. Hugo is written in Go. There are no complicated package dependencies to solve, and Go runs really fast. I heard it can get close to C. So after I finished my university applications, I decided to back up my posts and move the blog from Hexo to Hugo.


## Backing up the posts

Just like Hexo, Hugo uses Markdown for writing, so backing up the posts was the easiest part of the whole move. Just copy the images and the Markdown files somewhere else, and you are done.

## Installing Hugo

There are a few main ways to install Hugo:

1. Binary     (for all platforms)
2. Docker     (for all platforms)
3. Snap       (for Linux)
4. Homebrew   (for macOS and Linux)
5. MacPorts   (for macOS)
6. Chocolatey (for Windows)
7. Scoop      (for Windows)

You can find the instructions for all of them at <https://gohugo.io/getting-started/installing/>. Here I will show how to install it with Snap and Chocolatey.

### Snap

```bash
snap install hugo
```

It's that simple. Snap is great.

### Chocolatey

Chocolatey is one of the few package managers on Windows. I won't go into how to install it here. You may have already installed it when you installed git.

```bash
choco install hugo -confirm
```

Also just one line. Really simple.


## Choosing a theme

Hugo has a lot of themes. You can find all of them at <https://themes.gohugo.io/>.

Installing one is also really simple. Usually you just clone it from GitHub, set up `config.toml`, and it's OK.

In the end I chose the [Archie Theme](https://github.com/athul/archie). It's a pretty minimal theme, and I like this style a lot. It also has a built-in dark theme, so I don't have to write extra CSS, which was a big plus for me.

## Adjusting the theme

These are the built-in colors of Archie.

{{<figure src="/image/archie-theme.png" title="Light mode">}}
{{<figure src="/image/archie-dark.png" title="Dark mode">}}

The light mode is OK, but I think the colors of the dark mode are a bit ugly, and it feels like my eyes would get tired after a while. So I decided to change the colors a bit. I mainly used the [color tool](https://material.io/design/color/the-color-system.html#tools-for-picking-colors) from Material Design to pick them. In the end I went with the classic Material Design green as the main color, with a different shade for the light and the dark mode. Here is my CSS, in case it's useful.

Light mode
```css
:root{
--maincolor: #00897B;
--bordercl: #0782bf;
--callouctcolor:dodgerblue;
--hovercolor: #00897B;
--darkMaincolor: #80CBC4;
}
```

Dark mode
```css
body {
  color: white;
  background-color: #202124;
}

::-moz-selection {
  background: blue;
  color: #fff;
  text-shadow: none;
}

::selection {
  background: #89000e;
  color: #fff;
  text-shadow: none;
}
```

## Adjusting the fonts

Hugo themes usually don't set a Chinese font, so we have to do it ourselves.

I use Noto Sans TC from Google. Setting it up is really simple. Just add Noto Sans TC to `font-family` in the CSS, and use `@import` to import the font files from Google's CDN.

```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+TC&display=swap');

html {
  color: #232333;
  font-family: 'Roboto Mono', 'Noto Sans TC', monospace;
  text-align: justify;
  font-size: 16px;
  line-height: 1.5em;
}
```

But this way, the browser has to load extra files from a CDN. It's usually better to keep the font files on your own site, so they load faster. Here we use [google-webfonts-helper](https://google-webfonts-helper.herokuapp.com/fonts) to download the font.

{{<figure src="/image/google-webfont.png" title="google-webfont-helper">}}


It's easy to use. First choose Noto Sans TC in the menu on the left, **and select chinese-traditional** (this is really important, or the font you download won't have any Chinese characters). Then paste the CSS it generates into the CSS of your theme. For Archie, that's `font.css`. Finally, put the font files in the `fonts` folder, and you are done.

```css
/* noto-sans-tc-regular - chinese-traditional */
@font-face {
  font-family: 'Noto Sans TC';
  font-style: normal;
  font-weight: 400;
  src: url('../fonts/noto-sans-tc-v11-chinese-traditional-regular.eot'); /* IE9 Compat Modes */
  src: local(''),
       url('../fonts/noto-sans-tc-v11-chinese-traditional-regular.eot?#iefix') format('embedded-opentype'), /* IE6-IE8 */
       url('../fonts/noto-sans-tc-v11-chinese-traditional-regular.woff2') format('woff2'), /* Super Modern Browsers */
       url('../fonts/noto-sans-tc-v11-chinese-traditional-regular.woff') format('woff'), /* Modern Browsers */
       url('../fonts/noto-sans-tc-v11-chinese-traditional-regular.ttf') format('truetype'), /* Safari, Android, iOS */
       url('../fonts/noto-sans-tc-v11-chinese-traditional-regular.svg#NotoSansTC') format('svg'); /* Legacy iOS */
  font-display: swap; /*  this line shows a temporary font while the real one is still loading */
}
```


## favicon.ico

Archie doesn't come with a favicon. If you want to add one, you can use <https://realfavicongenerator.net/>. Just follow the steps on the site. The code for the icon goes in `header.html`, and the icon images go in the `static` folder.



## $\LaTeX$ support

There are usually two ways to show math on a web page: MathJax and KaTeX. This blog uses KaTeX. Setting it up is really simple. Just copy the code below to the beginning of `header.html`.

```html
<!-- KaTeX -->
{{- if .Params.katex -}}
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.13.6/dist/katex.min.css" integrity="sha384-81hI3kRV62VEhJBKVz7JsJzaUcP5Ty/E1FFdkLh6yz8uWthgdssaWCD1j8R1r2iU" crossorigin="anonymous">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.13.6/dist/katex.min.js" integrity="sha384-8swauRFcjK634lyiWVXOA0GdycMCzfbC+6qXGQroVKYve7SFHawYjryBtaLve4xl" crossorigin="anonymous"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.13.6/dist/contrib/auto-render.min.js" integrity="sha384-vZTG03m+2yp6N6BNi5iM4rW4oIwk5DfcNdFfxkk9ZWpDriOkXX8voJBFrAO7MpVl" crossorigin="anonymous"></script>
<script>
    document.addEventListener("DOMContentLoaded", function() {
        renderMathInElement(document.body, {
          // customised options
          // • auto-render specific keys, e.g.:
          delimiters: [
			{left: "$$", right: "$$", display: true},
			{left: "$", right: "$", display: false},
			{left: "\\(", right: "\\)", display: false},
			{left: "\\begin{equation}", right: "\\end{equation}", display: true},
			{left: "\\begin{align}", right: "\\end{align}", display: true},
			{left: "\\begin{alignat}", right: "\\end{alignat}", display: true},
			{left: "\\begin{gather}", right: "\\end{gather}", display: true},
			{left: "\\begin{CD}", right: "\\end{CD}", display: true},
			{left: "\\begin{cases}", right: "\\end{cases}", display: true},
			{left: "\\[", right: "\\]", display: true}
			],
          // • rendering keys, e.g.:
          throwOnError : false
        });
    });
</script>
{{- end -}}
```

Here `{{- if .Params.katex -}}` is the switch for KaTeX. Unless a post has `katex: true` in its front matter, the KaTeX JS files are not loaded, so the site loads faster.

One thing worth mentioning: if you turn on KaTeX, I suggest changing the Markdown renderer to `mmark`, so the front matter becomes:

```
---
...
katex: true
markup: "mmark"
...
---
```

After all this, you can use $\LaTeX$ on your blog and write math equations!

$$E=mc^2$$

## Automatic deployment with GitHub Pages and Travis CI

After setting everything up on our own computer, the last step is to put the site on the internet.

### Create [username].github.io

We use GitHub Pages to deploy our blog, so we need to create a repo on GitHub for our site. The repo must be named `[username].github.io`. For example, mine is `jayin92.github.io`.

Then you can set up `.gitignore`. After that, push the content of the site to the `master` branch. Here is my `.gitignore`:

```
*.log
public/
```

But after doing all this, you will find that there is nothing at <https://[username].github.io>. That's because the repo only has some Hugo config files and the Markdown files of the posts. We haven't generated the HTML files that can be shown on a web page yet. So how do we generate the HTML files automatically after pushing? This is where we need Travis CI.

### Setting up Travis CI

> Travis CI is an online, distributed continuous integration service in software development, used to build and test code hosted on GitHub. *from Wikipedia (translated)*

In short, when the `master` branch of the repo is updated, Travis CI can use Hugo to generate the HTML files automatically and push them to the `gh-pages` branch, where the static pages live. So how does Travis CI know how to generate the pages? This is where we need `.travis.yml`. It says what virtual machine to use, what packages to install on it, and what programs to run. Here is my `.travis.yml`:

```yaml
arch: arm64
os: linux
dist: focal
branches:
  only:
    - main

language: generic

install:
- wget -O /tmp/hugo.deb https://github.com/gohugoio/hugo/releases/download/v0.83.1/hugo_0.83.1_Linux-ARM64.deb
- sudo dpkg -i /tmp/hugo.deb

script:
  - HUGO_ENV=production hugo --gc --minify -v

deploy:
  strategy: git
  provider: pages
  skip_cleanup: true
  token: $GITHUB_TOKEN
  local_dir: $TRAVIS_BUILD_DIR/public
  on:
    branch: main

notifications:
  email:
      recipients:
        - jayin920805@gmail.com
      on_success: always
      on_failure: always
```

I think it's pretty easy to read. It installs Hugo on ARM64, generates the site, and pushes the static pages to the `gh-pages` branch.


Put `.travis.yml` in the root of the `master` branch, and add the `[username].github.io` repo to Travis CI at <https://www.travis-ci.com/>. After that, you can try pushing your files and see if Travis CI starts building. If the build succeeds, it should look like the picture below.

One more thing: for Travis CI to access the repo, you have to give it a GitHub Personal Access Token. There should be [tutorials](https://docs.travis-ci.com/user/deployment/pages/) for this online, so I won't go into it here.

{{<figure src="/image/travis-success.png" title="A successful build">}}

### Changing the GitHub Pages settings

If you are now happily thinking that your blog is finally online, you are wrong. There is one more step. Change the Source of GitHub Pages from `master` to `gh-pages`. After that, you should see that your blog is finally there!

{{<figure src="/image/github-branch.png" title="Changing the GitHub Pages settings">}}

## Google Analytics & Google Search Console

Google Analytics tells us how much traffic the blog gets and which page is viewed the most. Google Search Console lets the posts we worked hard on show up in Google's search results. There should be a lot of tutorials online for setting them up, so I won't go into it here.

## Thoughts

The whole move took me about a weekend, and the problems I ran into were all pretty easy to solve. After doing this, I think Hugo is much better than Hexo, and its structure is really clear. But as I'm writing this, the time when Google Search Console fetches `sitemap.xml` is not fixed, so you can't find my site on Google yet. I can only wait for Google to update it.
