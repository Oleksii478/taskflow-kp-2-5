import ServerDataPage from './pages/ServerDataPage.vue';
import HomePage from './pages/HomePage.vue';
import TasksPage from './pages/TasksPage.vue';
import AboutPage from './pages/AboutPage.vue';
import HelpPage from './pages/HelpPage.vue';
import ApiPage from './pages/ApiPage.vue';
export default [
  { path: '/server-data/', component: ServerDataPage },
  { path: '/', component: HomePage },
  { path: '/tasks/', component: TasksPage },
  { path: '/about/', component: AboutPage },
  { path: '/help/', component: HelpPage },
  { path: '/api-demo/', component: ApiPage },
];
