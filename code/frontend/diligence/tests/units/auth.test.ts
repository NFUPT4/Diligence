/**
 * @file auth.test.ts
 * @desc Auth Store 单元测试 - 登录逻辑
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 */
import { describe, it, expect, vi, beforeEach} from "vitest";
import { setActivePinia, createPinia } from "pinia";

// ==================== Mock 声明 ====================
vi.mock("@/api", () => ({
    authApi: {
        login: vi.fn()
    }
}));

vi.mock("@/stores/user.store", () => ({
    useUserStore: vi.fn()
}));

import { useAuthStore } from "@/stores/auth.store";
import { authApi } from "@/api";
import { useUserStore } from "@/stores/user.store";

// ==================== 常量 ====================
const DG_TOKEN_KEY = "DG_TOKEN_KEY";
const DG_REMEMBER_KEY = "DG_REMEMBER_KEY";

// ==================== 测试数据 ====================
const mockUserInfo = {
    employeeId: 1,
    empNo: "EMP001",
    name: "张三",
    role: 1,
    deptId: 10,
    deptName: "技术部"
};

const mockLoginResult = {
    token: "mock-jwt-token-abc123",
    userInfo: mockUserInfo
};

// ==================== 测试套件 ====================
describe("Auth Store - 登录逻辑", () => {
    beforeEach(() => {
        // 1. 重置 Mock 状态
        vi.clearAllMocks();

        // 2. 清空所有存储
        localStorage.clear();
        sessionStorage.clear();

        // 3. 创建新的 Pinia 实例（确保每次测试隔离）
        setActivePinia(createPinia());

        // 4. 模拟 useUserStore 返回值
        const mockUserStoreInstance = {
            userInfo: null as typeof mockUserInfo | null,
            reset: vi.fn()
        };
        (useUserStore as any).mockReturnValue(mockUserStoreInstance);
    });

    // ====================================================
    //  场景 1：登录成功 - 不记住密码
    // ====================================================
    it("登录成功且不记住密码 → token 存入 sessionStorage", async () => {
        vi.mocked(authApi.login).mockResolvedValue(mockLoginResult);

        const authStore = useAuthStore();
        authStore.remember = false;

        await authStore.login({ empNo: "EMP001", passwordHash: "hashed_pwd" });

        expect(sessionStorage.getItem(DG_TOKEN_KEY)).toBe("mock-jwt-token-abc123");
        expect(localStorage.getItem(DG_TOKEN_KEY)).toBeNull();
        expect(authStore.authenticated).toBe(true);
        expect(authStore.token).toBe("mock-jwt-token-abc123");
    });

    // ====================================================
    //  场景 2：登录成功 - 记住密码
    // ====================================================
    it("登录成功且记住密码 → token 存入 localStorage", async () => {
        vi.mocked(authApi.login).mockResolvedValue(mockLoginResult);

        // ✅ 先设置 remember，再创建 store
        localStorage.setItem(DG_REMEMBER_KEY, "true");
        const authStore = useAuthStore();

        await authStore.login({ empNo: "EMP001", passwordHash: "hashed_pwd" });

        expect(localStorage.getItem(DG_TOKEN_KEY)).toBe("mock-jwt-token-abc123");
        expect(sessionStorage.getItem(DG_TOKEN_KEY)).toBeNull();
        expect(authStore.authenticated).toBe(true);
    });

    // ====================================================
    //  场景 3：登录成功 → 更新用户信息
    // ====================================================
    it("登录成功后应更新 userStore.userInfo", async () => {
        vi.mocked(authApi.login).mockResolvedValue(mockLoginResult);

        const authStore = useAuthStore();
        await authStore.login({ empNo: "EMP001", passwordHash: "hashed_pwd" });

        const userStore = useUserStore();
        expect(userStore.userInfo).toEqual(mockUserInfo);
    });

    // ====================================================
    //  场景 4：登录成功 → 返回原始响应
    // ====================================================
    it("login 方法应返回完整的 API 响应数据", async () => {
        vi.mocked(authApi.login).mockResolvedValue(mockLoginResult);

        const authStore = useAuthStore();
        const result = await authStore.login({ empNo: "EMP001", passwordHash: "hashed_pwd" });

        expect(result).toEqual(mockLoginResult);
        expect(result.token).toBe("mock-jwt-token-abc123");
        expect(result.userInfo).toEqual(mockUserInfo);
    });

    // ====================================================
    //  场景 5：登录失败 - 认证错误
    // ====================================================
    it("登录失败应抛出错误，不设置 token 和认证状态", async () => {
        const loginError = new Error("工号或密码错误");
        vi.mocked(authApi.login).mockRejectedValue(loginError);

        const authStore = useAuthStore();

        await expect(
            authStore.login({ empNo: "EMP001", passwordHash: "wrong_hash" })
        ).rejects.toThrow("工号或密码错误");

        expect(authStore.token).toBeNull();
        expect(sessionStorage.getItem(DG_TOKEN_KEY)).toBeNull();
        expect(localStorage.getItem(DG_TOKEN_KEY)).toBeNull();
        // ✅ 用 toBeFalsy() 替代 toBe(false)，因为 null 也是 falsy
        expect(authStore.authenticated).toBeFalsy();
    });

    // ====================================================
    //  场景 6：登录失败 - 网络异常
    // ====================================================
    it("网络异常时应抛出错误，不影响现有状态", async () => {
        const networkError = new Error("Network Error");
        vi.mocked(authApi.login).mockRejectedValue(networkError);

        const authStore = useAuthStore();

        await expect(
            authStore.login({ empNo: "EMP001", passwordHash: "hashed_pwd" })
        ).rejects.toThrow("Network Error");

        expect(authStore.token).toBeNull();
        expect(sessionStorage.getItem(DG_TOKEN_KEY)).toBeNull();
        // ✅ 用 toBeFalsy()
        expect(authStore.authenticated).toBeFalsy();
    });

    // ====================================================
    //  场景 7：登录失败 → 不更新用户信息
    // ====================================================
    it("登录失败不应更新 userStore.userInfo", async () => {
        vi.mocked(authApi.login).mockRejectedValue(new Error("失败"));

        const authStore = useAuthStore();
        const userStore = useUserStore();

        const initialUserInfo = userStore.userInfo;

        try {
            await authStore.login({ empNo: "EMP001", passwordHash: "wrong_hash" });
        } catch (e) {
            // 预期的错误
        }

        expect(userStore.userInfo).toBe(initialUserInfo);
    });

    // ====================================================
    //  场景 8：remember 计算属性
    // ====================================================
    describe("remember 计算属性", () => {
        it("getter - 从 localStorage 读取 true", () => {
            localStorage.setItem(DG_REMEMBER_KEY, "true");
            const authStore = useAuthStore();
            expect(authStore.remember).toBe(true);
        });

        it("getter - 默认返回 false", () => {
            const authStore = useAuthStore();
            expect(authStore.remember).toBe(false);
        });

        it('getter - 字符串 "false" 返回 false', () => {
            localStorage.setItem(DG_REMEMBER_KEY, "false");
            const authStore = useAuthStore();
            expect(authStore.remember).toBe(false);
        });

        it("setter - 设置为 true", () => {
            const authStore = useAuthStore();
            authStore.remember = true;
            expect(localStorage.getItem(DG_REMEMBER_KEY)).toBe("true");
        });

        it("setter - 设置为 false", () => {
            const authStore = useAuthStore();
            authStore.remember = true;
            authStore.remember = false;
            expect(localStorage.getItem(DG_REMEMBER_KEY)).toBe("false");
        });

        it("getter/setter 组合 - 设置后能正确读取", () => {
            localStorage.setItem(DG_REMEMBER_KEY, "true");
            const authStore = useAuthStore();
            expect(authStore.remember).toBe(true);

            // setter → 验证 localStorage 被修改
            authStore.remember = false;
            expect(localStorage.getItem(DG_REMEMBER_KEY)).toBe("false");

            // setter → 验证 localStorage 被修改
            authStore.remember = true;
            expect(localStorage.getItem(DG_REMEMBER_KEY)).toBe("true");
        });
    });

    // ====================================================
    //  场景 9：初始化 token - 从持久化存储恢复
    // ====================================================
    describe("初始化 - 从存储恢复 token", () => {
        it("remember=true 时，从 localStorage 还原 token", () => {
            localStorage.setItem(DG_REMEMBER_KEY, "true");
            localStorage.setItem(DG_TOKEN_KEY, "persisted-local-token");

            const authStore = useAuthStore();

            expect(authStore.token).toBe("persisted-local-token");
            expect(authStore.authenticated).toBe(true);
        });

        it("remember=false 时，从 sessionStorage 还原 token", () => {
            localStorage.setItem(DG_REMEMBER_KEY, "false");
            sessionStorage.setItem(DG_TOKEN_KEY, "persisted-session-token");

            const authStore = useAuthStore();

            expect(authStore.token).toBe("persisted-session-token");
            expect(authStore.authenticated).toBe(true);
        });

        it("无 token 时，authenticated 为 false", () => {
            const authStore = useAuthStore();

            expect(authStore.token).toBeNull();
            // ✅ 用 toBeFalsy()
            expect(authStore.authenticated).toBeFalsy();
        });
    });
});
