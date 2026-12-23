<template lang="pug">
.container.text-center
  .row
    .col
      ul.list-inline.mb-0
        li.list-inline-item #[icon(name="bi:person")] Created by #[nuxt-link(to="https://alrico.es", v-bind="linkAttrs") Alberto Rico]
        li.list-inline-item #[icon(name="bi:github")] Code on #[nuxt-link(:to="repoLink", v-bind="linkAttrs") Github]
        li.list-inline-item #[icon(name="bi:translate")] Default translations by #[nuxt-link(:to="googleLink", v-bind="linkAttrs") Google Translate]
</template>

<script setup>
const googleLink = "https://translate.google.com/";
const repoLink = "https://github.com/alrico88/lengva";

const linkAttrs = {
  target: "_blank",
};
</script>
