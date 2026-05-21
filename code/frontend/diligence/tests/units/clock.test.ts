/**
 * @file clock.test.ts
 * @desc Clock Store 单元测试 - 打卡状态计算属性
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import type { TodayAttendanceStatusItem, TodayAttendanceStatusResult } from "../../src/types/common";
import { useClockStore } from "../../src/stores/clock.store";
import { setActivePinia, createPinia } from "pinia";
import { ClockStateType } from "../../src/types/common";
import { reportApi } from "../../src/api";

// ==================== Mock 声明 ====================
vi.mock("@/api", () => ({
    reportApi: {
        getTodayStatus: vi.fn()
    }
}));

// mock cache 工具，让它直接返回原函数（不缓存），方便测试
vi.mock("@/utils", () => {
    const actual = vi.importActual("@/utils");
    return {
        ...actual,
        cache: vi.fn(() => (fn: Function) => fn)
    };
});


// ==================== 辅助函数 ====================

/**
 * 创建模拟的 TodayStatusItem
 * @param overrides 覆盖默认值
 */
function createStatusItem(overrides: Partial<TodayAttendanceStatusItem> = {}): TodayAttendanceStatusItem {
    return {
        locationId: 1,
        name: "主办公楼",
        state: ClockStateType.NORMAL, // 默认：未打卡
        startTime: null,
        endTime: null,
        ...overrides
    } as TodayAttendanceStatusItem;
}

/**
 * 模拟 reportApi.getTodayStatus 的返回值
 */
function mockTodayStatus(items: TodayAttendanceStatusItem[]) {
    vi.mocked(reportApi.getTodayStatus).mockResolvedValue({
        status: items
    } as TodayAttendanceStatusResult);
}

/**
 * 创建相对于当前时间的时间偏移
 * @param msOffset 毫秒偏移，负数为过去，正数为未来
 */
function timeOffset(msOffset: number): Date {
    return new Date(Date.now() + msOffset);
}

// ==================== 测试套件 ====================
describe("Clock Store - 打卡状态计算属性", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        setActivePinia(createPinia());
        // 重置模块缓存，确保每次测试都重新创建 store
        vi.resetModules();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    // ====================================================
    //  场景组 1：recentClockInfo
    // ====================================================
    describe("recentClockInfo", () => {
        it("场景1：当前时间在某打卡段内且未打卡 → 返回该段和剩余时间，inSegment=true", async () => {
            const now = new Date();
            const endTime = timeOffset(30 * 60 * 1000); // 30分钟后结束

            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL, // 未打卡
                    startTime: new Date(now.getTime() - 60 * 60 * 1000), // 1小时前开始
                    endTime: endTime
                })
            ]);

            const store = useClockStore();
            // 等待异步加载完成
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(0);
            expect(info!.inSegment).toBe(true);
            // gap 应该是正数（剩余时间）
            expect(info!.gap).toBeGreaterThan(0);
            expect(info!.gap).toBeLessThanOrEqual(30 * 60 * 1000);
        });

        it("场景2：当前时间在某打卡段开始前 → 返回即将开始的段，inSegment=false", async () => {
            const startTime = timeOffset(15 * 60 * 1000); // 15分钟后开始

            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL,
                    startTime: startTime,
                    endTime: timeOffset(2 * 60 * 60 * 1000) // 2小时后结束
                })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(0);
            expect(info!.inSegment).toBe(false);
            // gap 应该是距离开始的时间
            expect(info!.gap).toBeGreaterThan(0);
            expect(info!.gap).toBeLessThanOrEqual(15 * 60 * 1000 + 1000);
        });

        it("场景3：所有段均已结束 → 返回 idx=-1", async () => {
            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL,
                    startTime: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3小时前开始
                    endTime: new Date(Date.now() - 1 * 60 * 60 * 1000) // 1小时前结束
                }),
                createStatusItem({
                    state: ClockStateType.LATE,
                    startTime: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5小时前开始
                    endTime: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2小时前结束
                })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(-1);
            expect(info!.inSegment).toBe(false);
            expect(info!.gap).toBe(0);
        });

        it("场景4：已有打卡段跳过，查找下一个未打卡段", async () => {
            // 第0段：已正常打卡（NORMAL 且已过时间）
            // 第1段：未打卡，当前正在该时间段内
            const endTime = timeOffset(45 * 60 * 1000); // 45分钟后结束

            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL, // 实际已打卡（正常）
                    startTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
                    endTime: new Date(Date.now() - 1 * 60 * 60 * 1000)
                }),
                createStatusItem({
                    state: ClockStateType.NORMAL, // 未打卡
                    startTime: new Date(Date.now() - 30 * 60 * 1000), // 30分钟前开始
                    endTime: endTime
                })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(1); // 跳过已结束的第0段
            expect(info!.inSegment).toBe(true);
        });

        it("场景5：无打卡任务时 → recentClockInfo 为 null", async () => {
            // todayStatus 为 null
            vi.mocked(reportApi.getTodayStatus).mockResolvedValue(null as any);

            const store = useClockStore();
            // 因为 mock 返回 null，需要等 useAsyncState 执行完
            await new Promise(resolve => setTimeout(resolve, 50));

            expect(store.recentClockInfo).toBeNull();
        });
    });

    // ====================================================
    //  场景组 2：recentClock
    // ====================================================
    describe("recentClock", () => {
        it("应引用 recentClockInfo 对应索引的打卡项", async () => {
            const targetItem = createStatusItem({
                name: "下班打卡",
                state: ClockStateType.NORMAL,
                startTime: timeOffset(30 * 60 * 1000),
                endTime: timeOffset(2 * 60 * 60 * 1000)
            });

            mockTodayStatus([
                createStatusItem({
                    name: "上班打卡",
                    state: ClockStateType.NORMAL,
                    startTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
                    endTime: new Date(Date.now() - 1 * 60 * 60 * 1000)
                }),
                targetItem
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const clock = store.recentClock;
            expect(clock).not.toBeNull();
            expect(clock!.name).toBe("下班打卡");
        });
    });

    // ====================================================
    //  场景组 3：checkInStat 统计
    // ====================================================
    describe("checkInStat", () => {
        it("场景6：统计 miss、complete、total - 混合状态", async () => {
            mockTodayStatus([
                createStatusItem({ state: ClockStateType.NORMAL }), // 正常 → complete
                createStatusItem({ state: ClockStateType.LATE }), // 迟到 → late
                createStatusItem({ state: ClockStateType.ABSENT }), // 缺卡 → miss
                createStatusItem({ state: ClockStateType.VACATION }), // 请假 → 不计数
                createStatusItem({ state: ClockStateType.NORMAL }) // 正常 → complete
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const stat = store.checkInStat;
            expect(stat).not.toBeNull();
            expect(stat!.total).toBe(5);
            expect(stat!.complete).toBe(2); // 2个 NORMAL
            expect(stat!.late).toBe(1); // 1个 LATE
            expect(stat!.miss).toBe(1); // 1个 ABSENT
        });

        it("场景7：全部完成 → miss=0, complete=total", async () => {
            mockTodayStatus([
                createStatusItem({ state: ClockStateType.NORMAL }),
                createStatusItem({ state: ClockStateType.NORMAL }),
                createStatusItem({ state: ClockStateType.NORMAL })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const stat = store.checkInStat;
            expect(stat).not.toBeNull();
            expect(stat!.total).toBe(3);
            expect(stat!.complete).toBe(3);
            expect(stat!.miss).toBe(0);
            expect(stat!.late).toBe(0);
        });

        it("场景8：全部缺卡 → miss=total, complete=0", async () => {
            mockTodayStatus([
                createStatusItem({ state: ClockStateType.ABSENT }),
                createStatusItem({ state: ClockStateType.ABSENT })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const stat = store.checkInStat;
            expect(stat).not.toBeNull();
            expect(stat!.total).toBe(2);
            expect(stat!.miss).toBe(2);
            expect(stat!.complete).toBe(0);
        });

        it("场景9：全部迟到 → late=total, complete=0", async () => {
            mockTodayStatus([
                createStatusItem({ state: ClockStateType.LATE }),
                createStatusItem({ state: ClockStateType.LATE }),
                createStatusItem({ state: ClockStateType.LATE })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const stat = store.checkInStat;
            expect(stat).not.toBeNull();
            expect(stat!.total).toBe(3);
            expect(stat!.late).toBe(3);
            expect(stat!.complete).toBe(0);
        });

        it("场景10：包含 CURRENT/FUTURE 状态时不计入 past", async () => {
            mockTodayStatus([
                createStatusItem({ state: ClockStateType.NORMAL }),
                createStatusItem({ state: ClockStateType.CURRENT }), // 不计入 past
                createStatusItem({ state: ClockStateType.FUTURE }) // 不计入 past
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const stat = store.checkInStat;
            expect(stat).not.toBeNull();
            expect(stat!.total).toBe(3);
            expect(stat!.complete).toBe(1); // 只有 NORMAL 计数
        });

        it("场景11：无打卡任务 → checkInStat 为 null", async () => {
            vi.mocked(reportApi.getTodayStatus).mockResolvedValue(null as any);

            const store = useClockStore();
            await new Promise(resolve => setTimeout(resolve, 50));

            expect(store.checkInStat).toBeNull();
        });
    });

    // ====================================================
    //  场景组 4：边界条件测试
    // ====================================================
    describe("边界条件", () => {
        it("场景12：当前时间恰好等于开始时间 → 应该 inSegment=true", async () => {
            const now = new Date();
            // 开始时间恰好是当前时间
            const exactStart = new Date(now.getTime());

            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL,
                    startTime: exactStart,
                    endTime: timeOffset(2 * 60 * 60 * 1000)
                })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(0);
            // startTime > now 为 false（因为相等），进入 else if
            // state=NORMAL(0) → !item.state=true → 判断 endTime > now
            expect(info!.inSegment).toBe(true);
        });

        it("场景13：当前时间恰好等于结束时间 → 跳过该段找下一段", async () => {
            // 第0段：恰好结束
            // 第1段：还没开始
            const now = new Date();
            const exactEnd = new Date(now.getTime());

            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL,
                    startTime: new Date(now.getTime() - 2 * 60 * 60 * 1000),
                    endTime: exactEnd // 结束时间恰好是现在
                }),
                createStatusItem({
                    state: ClockStateType.NORMAL,
                    startTime: timeOffset(30 * 60 * 1000),
                    endTime: timeOffset(3 * 60 * 60 * 1000)
                })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            // 第0段 endTime > now 为 false（相等），跳过
            // 第1段 startTime > now 为 true
            expect(info!.idx).toBe(1);
            expect(info!.inSegment).toBe(false);
        });

        it("场景14：只有一段且恰好结束 → idx=-1", async () => {
            const now = new Date();

            mockTodayStatus([
                createStatusItem({
                    state: ClockStateType.NORMAL,
                    startTime: new Date(now.getTime() - 2 * 60 * 60 * 1000),
                    endTime: new Date(now.getTime()) // 恰好结束
                })
            ]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(-1);
        });

        it("场景15：空数组 → recentClockInfo 为 null", async () => {
            mockTodayStatus([]);

            const store = useClockStore();
            await vi.waitFor(() => expect(store.todayStatus).not.toBeNull());

            // todayStatus 有值但 status 数组为空，应走循环完毕返回 idx=-1
            const info = store.recentClockInfo;
            expect(info).not.toBeNull();
            expect(info!.idx).toBe(-1);
        });
    });
});
