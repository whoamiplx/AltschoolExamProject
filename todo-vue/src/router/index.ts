import { createRouter, createWebHistory } from 'vue-router';
import TodoListView from '../views/TodoList.vue';
import TodoDetailsView from '../views/TodoDetails.vue';
import NotFoundView from '../views/NotFound.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: TodoListView,
    },
    {
      path: '/todos/:id',
      name: 'todo-details',
      component: TodoDetailsView,
      props: true,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
    },
  ],
});

export default router;