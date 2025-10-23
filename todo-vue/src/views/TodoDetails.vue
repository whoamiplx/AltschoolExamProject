<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, RouterLink } from 'vue-router';
import axios from 'axios';
import type { Todo } from '../types';

const route = useRoute();
const todo = ref<Todo | null>(null);
const loading = ref<boolean>(true);
const error = ref<Error | null>(null);

const id = route.params.id as string;
const BASE_URL = `https://jsonplaceholder.typicode.com/todos/${id}`;

const fetchTodo = async (): Promise<void> => {
  loading.value = true;
  error.value = null;
  try {
    const response = await axios.get<Todo>(BASE_URL);
    todo.value = response.data;
  } catch (err) {
    let errorMessage = 'Failed to load todo details.';
    if (axios.isAxiosError(err)) {
      if (err.response) {
        if (err.response.status === 404) {
          errorMessage = 'Todo not found.';
        } else {
          errorMessage = `Error: ${err.response.status} - ${
            err.response.statusText || 'Server Error'
          }`;
        }
      } else if (err.request) {
        errorMessage = 'Network error. No response received from server.';
      } else {
        errorMessage = err.message;
      }
    } else if (err instanceof Error) {
      errorMessage = err.message;
    }
    error.value = new Error(errorMessage);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchTodo();
});
</script>

<template>
  <main class="todo-detail-container">
    <div class="todo-detail-wrapper">
      <!-- Loading State -->
      <div v-if="loading">
        <p class="loading-message">Loading todo details...</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error">
        <p class="error-message">{{ error.message }}</p>
        <RouterLink to="/" class="back-button">Back to Todo List</RouterLink>
      </div>

      <!-- Todo Not Found -->
      <div v-else-if="!todo">
        <p class="error-message">No todo found with ID: {{ id }}</p>
        <RouterLink to="/" class="back-button">Back to Todo List</RouterLink>
      </div>

      <!-- Todo Details -->
      <div v-else>
        <header class="detail-header">
          <h2>Todo Details</h2>
        </header>
        <section class="detail-info">
          <p><strong>Title:</strong> {{ todo.title }}</p>
          <p><strong>ID:</strong> {{ todo.id }}</p>
          <p><strong>User ID:</strong> {{ todo.userId }}</p>
          <p>
            <strong>Status:</strong>
            <span
              :class="
                todo.completed ? 'status-completed' : 'status-pending'
              "
            >
              {{ todo.completed ? 'Completed' : 'Pending' }}
            </span>
          </p>
        </section>
        <RouterLink to="/" class="back-button">
          Back to Todo List
        </RouterLink>
      </div>
    </div>
  </main>
</template>

<style scoped>
/* Component-specific styles */
</style>