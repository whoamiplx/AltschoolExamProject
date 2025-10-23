<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import axios from 'axios';
import { RouterLink } from 'vue-router';
import {
  Checkbox,
  Modal,
  Form,
  FormItem,
  Input,
  Button,
  notification,
  Dropdown,
  Menu,
  MenuItem,
} from 'ant-design-vue';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FilterOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons-vue';
import type { Todo, AddTodoFormValues, EditTodoFormValues, FilterStatus, Theme } from '../types';

interface Props {
  toggleTheme: () => void;
  currentTheme: Theme;
}

const props = defineProps<Props>();


const todos = ref<Todo[]>([]);
const loading = ref<boolean>(true);
const error = ref<Error | null>(null);
const currentPage = ref<number>(1);
const searchTerm = ref<string>('');
const filterStatus = ref<FilterStatus>('all');

const isAddModalVisible = ref<boolean>(false);
const isEditModalVisible = ref<boolean>(false);
const isDeleteConfirmVisible = ref<boolean>(false);
const editingTodo = ref<Todo | null>(null);
const deletingTodoId = ref<number | null>(null);

const showSuccessModal = ref<boolean>(false);
const successModalTitle = ref<string>('');
const successModalMessage = ref<string>('');

const addFormState = ref<AddTodoFormValues>({
  title: '',
  completed: false,
});

const editFormState = ref<EditTodoFormValues>({
  title: '',
  completed: false,
});

// Constants
const todosPerPage = 10;
const BASE_URL = 'https://jsonplaceholder.typicode.com/todos';

// Methods
const displaySuccessModal = (title: string, message: string): void => {
  successModalTitle.value = title;
  successModalMessage.value = message;
  showSuccessModal.value = true;
};

const fetchTodos = async (): Promise<void> => {
  loading.value = true;
  error.value = null;
  try {
    const response = await axios.get<Todo[]>(BASE_URL);
    todos.value = response.data;
  } catch (err) {
    let errorMessage = 'Oops! Failed to load todos.';
    if (axios.isAxiosError(err)) {
      if (err.response) {
        errorMessage = `Error: ${err.response.status} - ${
          err.response.statusText || 'Server Error'
        }`;
      } else if (err.request) {
        errorMessage = 'Network error. No response received from server.';
      } else {
        errorMessage = err.message;
      }
    } else if (err instanceof Error) {
      errorMessage = err.message;
    }
    notification.error({
      message: 'API Error',
      description: errorMessage,
      placement: 'topRight',
    });
    error.value = new Error(errorMessage);
  } finally {
    loading.value = false;
  }
};

const handleAddTodo = async (): Promise<void> => {
  if (!addFormState.value.title.trim()) {
    notification.warning({
      message: 'Validation Error',
      description: "What's the plan, bestie?",
      placement: 'topRight',
    });
    return;
  }

  try {
    const response = await axios.post<Todo>(BASE_URL, {
      title: addFormState.value.title,
      completed: false,
      userId: 1,
    });
    const newTodo: Todo = {
      ...response.data,
      id: Math.max(...todos.value.map((t) => t.id), 200) + 1,
    };
    todos.value.unshift(newTodo);
    isAddModalVisible.value = false;
    addFormState.value = { title: '', completed: false };
    displaySuccessModal(
      'Todo Added Successfully!',
      `"${newTodo.title}" has been added. (Note: JSONPlaceholder simulates this; data is not persistent)`
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Could not add todo.';
    notification.error({
      message: 'Add Todo Failed',
      description: errorMessage,
      placement: 'topRight',
    });
  }
};

const handleEditClick = (todo: Todo): void => {
  editingTodo.value = todo;
  editFormState.value = {
    title: todo.title,
    completed: todo.completed,
  };
  isEditModalVisible.value = true;
};

const handleUpdateTodo = async (): Promise<void> => {
  if (!editingTodo.value) return;
  
  if (!editFormState.value.title.trim()) {
    notification.warning({
      message: 'Validation Error',
      description: "What's the plan, bestie?",
      placement: 'topRight',
    });
    return;
  }

  try {
    const updatedTodoData: Todo = {
      id: editingTodo.value.id,
      title: editFormState.value.title,
      completed: editFormState.value.completed,
      userId: editingTodo.value.userId,
    };
    await axios.put(`${BASE_URL}/${editingTodo.value.id}`, updatedTodoData);
    
    const index = todos.value.findIndex((t) => t.id === editingTodo.value!.id);
    if (index !== -1) {
      todos.value[index] = updatedTodoData;
    }
    
    isEditModalVisible.value = false;
    editingTodo.value = null;
    displaySuccessModal(
      'Todo Edited Successfully!',
      `"${updatedTodoData.title}" has been updated. (Important notice: Data is not persistent as JSONPlaceholder simulates this)`
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Could not update todo.';
    notification.error({
      message: 'Todo Update Failed',
      description: errorMessage,
      placement: 'topRight',
    });
  }
};

const handleDeleteClick = (id: number): void => {
  deletingTodoId.value = id;
  isDeleteConfirmVisible.value = true;
};

const handleConfirmDelete = async (): Promise<void> => {
  try {
    await axios.delete(`${BASE_URL}/${deletingTodoId.value}`);
    todos.value = todos.value.filter((todo) => todo.id !== deletingTodoId.value);
    isDeleteConfirmVisible.value = false;
    deletingTodoId.value = null;
    displaySuccessModal(
      'Todo Deleted Successfully!',
      'Task has been deleted. (Important notice: Data is not persistent as JSONPlaceholder simulates this)'
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Could not delete todo.';
    notification.error({
      message: 'Sorry, Delete Failed',
      description: errorMessage,
      placement: 'topRight',
    });
  }
};

// Computed
const filteredAndSearchedTodos = computed<Todo[]>(() => {
  let filtered = todos.value;

  if (filterStatus.value === 'completed') {
    filtered = filtered.filter((todo) => todo.completed);
  } else if (filterStatus.value === 'incomplete') {
    filtered = filtered.filter((todo) => !todo.completed);
  }

  if (searchTerm.value) {
    filtered = filtered.filter((todo) =>
      todo.title.toLowerCase().includes(searchTerm.value.toLowerCase())
    );
  }
  return filtered;
});

const indexOfLastTodo = computed(() => currentPage.value * todosPerPage);
const indexOfFirstTodo = computed(() => indexOfLastTodo.value - todosPerPage);
const currentTodos = computed(() =>
  filteredAndSearchedTodos.value.slice(indexOfFirstTodo.value, indexOfLastTodo.value)
);
const totalPages = computed(() =>
  Math.ceil(filteredAndSearchedTodos.value.length / todosPerPage)
);

const paginate = (pageNumber: number): void => {
  currentPage.value = pageNumber;
};

const renderPageNumbers = computed(() => {
  const pageNumbers: (number | string)[] = [];
  const maxPageButtons = 5;

  if (totalPages.value <= maxPageButtons) {
    for (let i = 1; i <= totalPages.value; i++) {
      pageNumbers.push(i);
    }
  } else {
    let startPage = Math.max(1, currentPage.value - Math.floor(maxPageButtons / 2));
    let endPage = Math.min(totalPages.value, startPage + maxPageButtons - 1);

    if (endPage === totalPages.value) {
      startPage = Math.max(1, totalPages.value - maxPageButtons + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    if (startPage > 1) {
      if (startPage > 2) pageNumbers.unshift('...');
      pageNumbers.unshift(1);
    }
    if (endPage < totalPages.value) {
      if (endPage < totalPages.value - 1) pageNumbers.push('...');
      pageNumbers.push(totalPages.value);
    }
  }

  return pageNumbers;
});

const handleFilterChange = (info: { key: string | number }): void => {
  filterStatus.value = String(info.key) as FilterStatus;
};

onMounted(() => {
  fetchTodos();
});

watch([searchTerm, filterStatus], () => {
  currentPage.value = 1;
});
</script>

<template>
  <main class="todo-list-container">
    <!-- Loading State -->
    <div v-if="loading" class="todo-list-wrapper">
      <div class="loading-state-container">
        <div class="loading-spinner"></div>
        <p class="loading-text">Loading todos, please wait...</p>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="todo-list-wrapper">
      <p class="error-message">Error: {{ error.message }}</p>
      <p class="error-message">
        Please check your network connection or try again later.
      </p>
    </div>

    <!-- Main Content -->
    <div v-else class="todo-list-wrapper">
      <header class="todo-list-header">
        <h2>Hot Girl Checklist</h2>
        <div class="header-controls-row">
          <Button
            type="primary"
            @click="isAddModalVisible = true"
            class="add-todo-button"
          >
            <template #icon>
              <PlusOutlined />
            </template>
            Add New Todo
          </Button>

          <Input
            id="search-todo"
            v-model:value="searchTerm"
            class="search-input"
            placeholder="Q Search"
          />
          <Dropdown trigger="click" placement="bottomRight">
            <Button class="filter-dropdown-button">
              <FilterOutlined /> Filter
            </Button>
            <template #overlay>
              <Menu :selected-keys="[filterStatus]" @click="handleFilterChange">
                <MenuItem key="all">All</MenuItem>
                <MenuItem key="completed">Completed</MenuItem>
                <MenuItem key="incomplete">Incomplete</MenuItem>
              </Menu>
            </template>
          </Dropdown>
          <Button @click="props.toggleTheme" class="theme-toggle-button"></Button>
          <Button @click="props.toggleTheme" class="theme-toggle-button">
            <span v-if="props.currentTheme === 'dark'">☀️</span>
            <span v-else>🌙</span>
          </Button>
        </div>
      </header>

      <section class="todo-items-grid">
        <p v-if="currentTodos.length === 0" class="no-todos-message">
          Sorry, Nothing here. You either finished everything... or forgot to add them.
        </p>

        <div
          v-for="todo in currentTodos"
          :key="todo.id"
          class="todo-item-card"
        >
          <div class="todo-item-card-content">
            <Checkbox :checked="todo.completed" disabled />
            <span
              :class="['todo-item-title', { 'completed-text': todo.completed }]"
            >
              {{ todo.title }}
            </span>
          </div>
          <div class="todo-card-footer">
            <Button
              size="small"
              class="action-button edit-button"
              @click="handleEditClick(todo)"
            >
              <template #icon>
                <EditOutlined />
              </template>
              Edit
            </Button>
            <Button
              size="small"
              class="action-button delete-button"
              @click="handleDeleteClick(todo.id)"
            >
              <template #icon>
                <DeleteOutlined />
              </template>
              Delete
            </Button>
            <RouterLink
              :to="`/todos/${todo.id}`"
              class="action-button view-button"
            >
              View
            </RouterLink>
          </div>
        </div>
      </section>

      <nav class="pagination-controls">
        <button
          class="pagination-button"
          @click="paginate(currentPage - 1)"
          :disabled="currentPage === 1"
        >
          Previous
        </button>

        <template v-for="(number, index) in renderPageNumbers" :key="index">
          <button
            v-if="typeof number === 'number'"
            @click="paginate(number)"
            :class="['pagination-button', { active: currentPage === number }]"
          >
            {{ number }}
          </button>
          <span v-else class="current-page-info">...</span>
        </template>

        <button
          class="pagination-button"
          @click="paginate(currentPage + 1)"
          :disabled="currentPage === totalPages || totalPages === 0"
        >
          Next
        </button>
      </nav>
    </div>

    <!-- Add Todo Modal -->
    <Modal
      v-model:open="isAddModalVisible"
      title="Add New Todo"
      :footer="null"
      @cancel="addFormState = { title: '', completed: false }"
    >
      <Form layout="vertical" @finish="handleAddTodo">
        <FormItem label="Todo Title" required>
          <Input
            v-model:value="addFormState.title"
            placeholder="e.g., Plan social media content"
          />
        </FormItem>
        <FormItem>
          <Button type="primary" html-type="submit" class="add-todo-modal-button">
            Add Todo
          </Button>
          <Button
            @click="
              isAddModalVisible = false;
              addFormState = { title: '', completed: false };
            "
            style="margin-left: 8px"
          >
            Cancel
          </Button>
        </FormItem>
      </Form>
    </Modal>

    <!-- Edit Todo Modal -->
    <Modal
      v-model:open="isEditModalVisible"
      title="Edit Todo"
      :footer="null"
      @cancel="
        isEditModalVisible = false;
        editingTodo = null;
      "
    >
      <Form layout="vertical" @finish="handleUpdateTodo">
        <FormItem label="Todo Title" required>
          <Input
            v-model:value="editFormState.title"
            placeholder="e.g., Make Bed"
          />
        </FormItem>
        <FormItem>
          <Checkbox v-model:checked="editFormState.completed">
            Completed
          </Checkbox>
        </FormItem>
        <FormItem>
          <Button type="primary" html-type="submit">Update Todo</Button>
          <Button
            @click="
              isEditModalVisible = false;
              editingTodo = null;
            "
            style="margin-left: 8px"
          >
            Cancel
          </Button>
        </FormItem>
      </Form>
    </Modal>

    <!-- Delete Confirmation Modal -->
    <Modal
      v-model:open="isDeleteConfirmVisible"
      title="Confirm Delete"
      ok-text="Delete"
      cancel-text="Cancel"
      :ok-button-props="{ danger: true }"
      @ok="handleConfirmDelete"
      @cancel="
        isDeleteConfirmVisible = false;
        deletingTodoId = null;
      "
    >
      <p>Delete it like you delete red flags?</p>
    </Modal>

    <!-- Success Modal -->
    <Modal
      v-model:open="showSuccessModal"
      :title="successModalTitle"
      centered
      @cancel="showSuccessModal = false"
    >
      <div style="text-align: center; margin-bottom: 20px">
        <CheckCircleOutlined style="font-size: 48px; color: #28a745" />
      </div>
      <p style="text-align: center; font-size: 1.1em; color: #333333">
        {{ successModalMessage }}
      </p>
      <template #footer>
        <Button type="primary" @click="showSuccessModal = false">OK</Button>
      </template>
    </Modal>
  </main>
    </template>
