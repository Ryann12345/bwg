# 博物馆展厅客流引导系统 - API 接口说明文档

## 项目概览

本项目是一个博物馆展厅客流引导系统的前端实现，采用 **React + TypeScript + Vite + SCSS** 技术栈开发。

### 项目结构

```
src/
├── api/                    # API 接口层（核心，可替换为真实后端）
│   ├── index.ts           # 统一导出
│   ├── request.ts         # 请求封装（mock 请求，可替换为 axios/fetch）
│   ├── hallApi.ts         # 展厅相关 API
│   ├── exhibitApi.ts      # 展品相关 API
│   ├── guideApi.ts        # 讲解员相关 API
│   ├── tourSessionApi.ts  # 讲解场次相关 API
│   ├── scheduleApi.ts     # 排班相关 API
│   ├── routeApi.ts        # 推荐路线相关 API
│   └── statisticsApi.ts   # 统计数据相关 API
│
├── types/                  # TypeScript 类型定义
│   └── index.ts
│
├── mock/                   # 模拟数据
│   └── index.ts
│
├── components/             # 公共组件
│   ├── StatCard/          # 统计卡片
│   ├── FloorMap/          # 展厅平面图
│   └── Navigation/        # 导航栏
│
├── pages/                  # 页面
│   ├── Visitor/           # 游客端页面
│   └── Admin/             # 管理端页面
│
├── styles/                 # 全局样式
│   ├── variables.scss     # CSS 变量定义
│   ├── reset.scss         # 样式重置
│   └── main.scss          # 全局样式入口
│
├── utils/                  # 工具函数
│   └── index.ts
│
├── App.tsx                # 应用根组件
└── main.tsx               # 应用入口
```

---

## API 接口层说明

### 1. 请求封装 (`request.ts`)

当前使用 mock 请求，后续接后端时需要替换。

**当前实现：**
```typescript
// 使用 mock 延迟，返回 ApiResponse 格式
async function mockRequest<T>(
  handler: () => T | Promise<T>,
  options?: { delay?: number }
): Promise<ApiResponse<T>>
```

**替换为真实后端示例（使用 axios）：**

```typescript
import axios from 'axios';
import type { ApiResponse } from '@/types';

const API_BASE_URL = '/api'; // 后端 API 基础地址

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器
axiosInstance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    // 统一错误处理
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export const request = {
  get: async <T>(url: string): Promise<ApiResponse<T>> => {
    return await axiosInstance.get(url);
  },
  post: async <T>(url: string, data?: unknown): Promise<ApiResponse<T>> => {
    return await axiosInstance.post(url, data);
  },
  put: async <T>(url: string, data?: unknown): Promise<ApiResponse<T>> => {
    return await axiosInstance.put(url, data);
  },
  delete: async <T>(url: string): Promise<ApiResponse<T>> => {
    return await axiosInstance.delete(url);
  },
};
```

---

### 2. 展厅 API (`hallApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getAllHalls()` | GET | `/api/halls` | 获取所有展厅列表 |
| `getHallById(id)` | GET | `/api/halls/:id` | 根据 ID 获取单个展厅 |
| `getHallsByFloor(floor)` | GET | `/api/halls/floor/:floor` | 获取指定楼层的展厅 |
| `updateHallStatus(id, status)` | PUT | `/api/halls/:id/status` | 更新展厅状态（开放/关闭/维护） |
| `updateHallCapacity(id, maxCapacity)` | PUT | `/api/halls/:id/capacity` | 更新展厅限流人数 |
| `updateHallVisitors(id, currentVisitors)` | PUT | `/api/halls/:id/visitors` | 更新展厅当前人数 |

**请求/响应示例：**
```typescript
// 获取所有展厅
const result = await hallApi.getAllHalls();
// 响应格式:
// {
//   success: boolean,
//   data: ExhibitionHall[],
//   message: string,
//   timestamp: number
// }
```

---

### 3. 展品 API (`exhibitApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getAllExhibits()` | GET | `/api/exhibits` | 获取所有展品 |
| `getExhibitById(id)` | GET | `/api/exhibits/:id` | 根据 ID 获取展品 |
| `getExhibitsByHall(hallId)` | GET | `/api/exhibits/hall/:hallId` | 获取指定展厅的展品 |
| `getHotExhibits(limit?)` | GET | `/api/exhibits/hot` | 获取热门展品 |
| `searchExhibits(keyword)` | GET | `/api/exhibits/search` | 搜索展品 |

---

### 4. 讲解员 API (`guideApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getAllGuides()` | GET | `/api/guides` | 获取所有讲解员 |
| `getGuideById(id)` | GET | `/api/guides/:id` | 根据 ID 获取讲解员 |
| `searchGuides(keyword)` | GET | `/api/guides/search` | 搜索讲解员 |
| `getGuidesBySpecialization(specialization)` | GET | `/api/guides/specialization/:specialization` | 根据专长获取讲解员 |

---

### 5. 讲解场次 API (`tourSessionApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getAllSessions()` | GET | `/api/tour-sessions` | 获取所有场次 |
| `getSessionById(id)` | GET | `/api/tour-sessions/:id` | 根据 ID 获取场次 |
| `getSessionsByHall(hallId)` | GET | `/api/tour-sessions/hall/:hallId` | 获取指定展厅的场次 |
| `getSessionsByGuide(guideId)` | GET | `/api/tour-sessions/guide/:guideId` | 获取指定讲解员的场次 |
| `getUpcomingSessions()` | GET | `/api/tour-sessions/upcoming` | 获取即将开始的场次 |
| `joinSession(sessionId)` | PUT | `/api/tour-sessions/:id/join` | 预约/加入场次 |
| `createSession(session)` | POST | `/api/tour-sessions` | 创建场次 |
| `cancelSession(id)` | DELETE | `/api/tour-sessions/:id` | 取消场次 |

---

### 6. 排班 API (`scheduleApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getAllSchedules()` | GET | `/api/schedules` | 获取所有排班 |
| `getScheduleById(id)` | GET | `/api/schedules/:id` | 根据 ID 获取排班 |
| `getSchedulesByGuide(guideId)` | GET | `/api/schedules/guide/:guideId` | 获取指定讲解员的排班 |
| `getSchedulesByDate(date)` | GET | `/api/schedules/date/:date` | 获取指定日期的排班 |
| `getSchedulesByHall(hallId)` | GET | `/api/schedules/hall/:hallId` | 获取指定展厅的排班 |
| `createSchedule(schedule)` | POST | `/api/schedules` | 创建排班 |
| `updateSchedule(id, updates)` | PUT | `/api/schedules/:id` | 更新排班 |
| `deleteSchedule(id)` | DELETE | `/api/schedules/:id` | 删除排班 |

---

### 7. 推荐路线 API (`routeApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getAllRoutes()` | GET | `/api/routes` | 获取所有推荐路线 |
| `getRouteById(id)` | GET | `/api/routes/:id` | 根据 ID 获取路线 |
| `getHotRoutes()` | GET | `/api/routes/hot` | 获取热门路线 |
| `getRoutesByTime(maxMinutes)` | GET | `/api/routes/time/:maxMinutes` | 根据时长筛选路线 |
| `createRoute(route)` | POST | `/api/routes` | 创建路线 |
| `updateRoute(id, updates)` | PUT | `/api/routes/:id` | 更新路线 |
| `deleteRoute(id)` | DELETE | `/api/routes/:id` | 删除路线 |

---

### 8. 统计 API (`statisticsApi.ts`)

| 方法名 | HTTP 方法 | 路径 | 说明 |
|--------|----------|------|------|
| `getStatistics()` | GET | `/api/statistics` | 获取统计数据 |
| `refreshStatistics()` | POST | `/api/statistics/refresh` | 刷新统计数据 |
| `updateTotalVisitors(increment)` | PUT | `/api/statistics/total-visitors` | 更新总客流 |

---

## 数据类型定义

### 核心类型

```typescript
// 拥挤程度
type CrowdLevel = 'low' | 'medium' | 'high' | 'closed';

// 展厅状态
type HallStatus = 'open' | 'closed' | 'maintenance';

// API 统一响应格式
interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message: string;
  timestamp: number;
}

// 展厅
interface ExhibitionHall {
  id: string;
  name: string;
  nameEn: string;
  description: string;
  floor: number;
  position: { x: number; y: number; width: number; height: number };
  currentVisitors: number;
  maxCapacity: number;
  crowdLevel: CrowdLevel;
  status: HallStatus;
  theme: string;
  estimatedVisitTime: number;
  exhibits: Exhibit[];
}

// 展品
interface Exhibit {
  id: string;
  name: string;
  imageUrl: string;
  description: string;
  hallId: string;
  isHot: boolean;
  popularity: number; // 0-100
  age: string;
}

// 讲解员
interface Guide {
  id: string;
  name: string;
  avatar: string;
  title: string;
  specialization: string;
  rating: number; // 0-5
}

// 讲解场次
interface TourSession {
  id: string;
  hallId: string;
  hallName: string;
  guideId: string;
  guideName: string;
  startTime: string; // "HH:mm"
  endTime: string;
  maxParticipants: number;
  currentParticipants: number;
  language: string;
  status: 'upcoming' | 'ongoing' | 'ended';
}

// 排班
interface Schedule {
  id: string;
  guideId: string;
  date: string; // "YYYY-MM-DD"
  startTime: string;
  endTime: string;
  hallId: string;
  hallName: string;
  type: 'tour' | 'duty' | 'rest';
}

// 推荐路线
interface RecommendedRoute {
  id: string;
  name: string;
  description: string;
  estimatedTime: number; // 分钟
  hallOrder: string[];
  hallNames: string[];
  isHot: boolean;
}

// 统计数据
interface Statistics {
  totalVisitors: number;
  currentVisitors: number;
  openHalls: number;
  totalHalls: number;
  avgCrowdLevel: CrowdLevel;
  ongoingTours: number;
}
```

---

## 替换 Mock 数据为真实后端指南

### 步骤 1: 修改 `request.ts`

参考上文 **"替换为真实后端示例"**，使用 axios 或 fetch 替换现有的 mockRequest。

### 步骤 2: 修改各 API 文件中的实现

以 `hallApi.ts` 为例：

```typescript
// 修改前（mock 方式）
export const hallApi = {
  getAllHalls: () => request.get('/api/halls', () => [...hallsData]),
  // ...
};

// 修改后（真实 API 方式）
export const hallApi = {
  getAllHalls: () => request.get<ExhibitionHall[]>('/api/halls'),
  getHallById: (id: string) => request.get<ExhibitionHall>(`/api/halls/${id}`),
  updateHallStatus: (id: string, status: HallStatus) => 
    request.put<ExhibitionHall>(`/api/halls/${id}/status`, { status }),
  updateHallCapacity: (id: string, maxCapacity: number) =>
    request.put<ExhibitionHall>(`/api/halls/${id}/capacity`, { maxCapacity }),
  // ...其他方法
};
```

### 步骤 3: 删除 mock 数据（可选）

当后端完全对接后，可以删除 `src/mock/` 目录。

---

## 页面功能说明

### 游客端 (`/visitor`)

1. **实时统计卡片**
   - 实时客流
   - 开放展厅数
   - 进行中讲解数
   - 平均拥挤程度

2. **展厅平面图**
   - 可视化展示展厅位置
   - 颜色标识拥挤程度（绿-舒适、黄-适中、红-拥挤、灰-关闭）
   - 鼠标悬停显示详情

3. **推荐参观路线**
   - 展示多条推荐路线
   - 显示预计用时
   - 热门路线标识

4. **即将开始的讲解**
   - 显示场次时间、展厅、讲解员
   - 预约功能

5. **热门展品**
   - 展品图片、名称、年代
   - 热度进度条

6. **所有展厅状态**
   - 列表展示所有展厅
   - 当前客流/最大容量
   - 拥挤程度进度条

### 管理端 (`/admin`)

1. **展厅管理**
   - 编辑展厅最大容量（限流）
   - 修改展厅状态（开放/关闭/维护）
   - 实时数据展示

2. **排班管理**
   - 查看所有排班
   - 新增排班（选择讲解员、日期、时间、展厅、类型）
   - 删除排班

3. **讲解员管理**
   - 讲解员列表（头像、名称、职称、评分）
   - 专长领域展示
   - 今日排班长数

---

## 样式变量说明

颜色变量定义在 `src/styles/variables.scss`：

```scss
// 主题色
--color-primary: #1a73e8;    // 主色调（蓝色）
--color-success: #34a853;     // 成功（绿色）
--color-warning: #fbbc04;     // 警告（黄色）
--color-danger: #ea4335;      // 危险（红色）

// 拥挤程度颜色
--color-crowd-low: #34a853;    // 舒适-绿
--color-crowd-medium: #fbbc04; // 适中-黄
--color-crowd-high: #ea4335;   // 拥挤-红
--color-crowd-closed: #5f6368; // 关闭-灰

// 背景色
--bg-primary: #0a1628;    // 主背景（深蓝）
--bg-secondary: #0f2847;  // 次背景
--bg-card: rgba(15, 40, 71, 0.8); // 卡片背景（半透明）

// 文字色
--text-primary: #ffffff;    // 主文字
--text-secondary: #9aa0a6;  // 次要文字
--text-muted: #5f6368;      // 弱化文字
```

如需更换主题色，只需修改这些 CSS 变量即可。
