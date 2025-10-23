<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import { RouterView } from 'vue-router';
import type { Theme } from './types';

const currentTheme = ref<Theme>('light');

onMounted(() => {
  const savedTheme = localStorage.getItem('theme') as Theme | null;
  if (savedTheme) {
    currentTheme.value = savedTheme;
  }
  document.documentElement.setAttribute('data-theme', currentTheme.value);
});

watch(currentTheme, (newTheme) => {
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
});

const toggleTheme = (): void => {
  currentTheme.value = currentTheme.value === 'light' ? 'dark' : 'light';
};
</script>

<template>
  <RouterView :toggle-theme="toggleTheme" :current-theme="currentTheme" />
</template>

<style>
@import './styles/todoList.css';
</style>