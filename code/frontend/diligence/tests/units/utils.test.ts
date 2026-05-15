/**
 * @file utils.test.ts
 * @desc 工具函数单元测试
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 */
import { describe, it, expect } from "vitest";
import { hash, timeStampToTime, timeOffset, calcTimeDiff, haversine } from "../../src/utils/utils";

// ==================== hash ====================
describe("hash", () => {
    it("相同输入应返回相同的 SHA-256 哈希值", async () => {
        const result1 = await hash("hello");
        const result2 = await hash("hello");
        expect(result1).toBe(result2);
        // SHA-256 输出固定 64 位十六进制
        expect(result1).toHaveLength(64);
    });

    it("不同输入应产生不同结果", async () => {
        const result1 = await hash("hello");
        const result2 = await hash("world");
        expect(result1).not.toBe(result2);
    });

    it("空字符串也应有固定哈希", async () => {
        const result = await hash("");
        expect(result).toHaveLength(64);
    });

    it("返回的是小写十六进制字符串", async () => {
        const result = await hash("test");
        expect(result).toMatch(/^[0-9a-f]{64}$/);
    });

    it("已知输入应对应已知哈希值（SHA-256 标准）", async () => {
        // SHA-256("test") 的标准值
        const result = await hash("test");
        expect(result).toBe("9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08");
    });
});

// ==================== calcTimeDiff ====================
describe('calcTimeDiff', () => {
    it('计算两个日期的差值（两参数形式）', () => {
        // ✅ 注意：calcTimeDiff(start, end) = start - end
        const end = new Date('2026-01-02T01:02:03')
        const start = new Date('2026-01-01T00:00:00')
        const result = calcTimeDiff(end, start)  // end - start

        expect(result.day).toBe(1)
        expect(result.hour).toBe(1)
        expect(result.minute).toBe(2)
        expect(result.second).toBe(3)
    })

    it('跨月差值计算', () => {
        const end = new Date('2026-02-01T01:00:00')
        const start = new Date('2026-01-31T23:00:00')
        const result = calcTimeDiff(end, start)  // end - start

        expect(result.day).toBe(0)
        expect(result.hour).toBe(2)
        expect(result.minute).toBe(0)
    })

    it('跨年差值计算', () => {
        const end = new Date('2026-01-01T01:30:00')
        const start = new Date('2025-12-31T23:00:00')
        const result = calcTimeDiff(end, start)  // end - start

        expect(result.day).toBe(0)
        expect(result.hour).toBe(2)
        expect(result.minute).toBe(30)
    })

    it('结束时间早于开始时间 → 负数差值', () => {
        const early = new Date('2026-01-01T00:00:00')
        const late = new Date('2026-01-02T00:00:00')
        const result = calcTimeDiff(early, late)  // early - late = 负数

        expect(result.day).toBe(-1)
    });
});
// ==================== timeOffset ====================
describe("timeOffset", () => {
    it("正偏移 → 返回未来的时间", () => {
        const base = new Date("2026-01-01T00:00:00Z");
        const offset = 60 * 60 * 1000; // 1小时
        const result = timeOffset(base, offset);

        expect(result.getTime()).toBe(base.getTime() + offset);
    });

    it("负偏移 → 返回过去的时间", () => {
        const base = new Date("2026-01-01T00:00:00Z");
        const offset = -60 * 60 * 1000; // -1小时
        const result = timeOffset(base, offset);

        expect(result.getTime()).toBe(base.getTime() + offset);
    });

    it("0 偏移 → 返回相同时间的新对象", () => {
        const base = new Date("2026-01-01T00:00:00Z");
        const result = timeOffset(base, 0);

        expect(result.getTime()).toBe(base.getTime());
        // 不是同一个引用
        expect(result).not.toBe(base);
    });

    it("跨天偏移", () => {
        const base = new Date("2026-01-01T23:00:00");
        const offset = 3 * 60 * 60 * 1000; // 3小时 → 跨越到第二天
        const result = timeOffset(base, offset);

        expect(result.getHours()).toBe(2);
        expect(result.getDate()).toBe(2); // 1月2日
    });
});

// ==================== timeStampToTime ====================
describe("timeStampToTime", () => {
    it("字符串时间戳转 Date", () => {
        const result = timeStampToTime("1700000000000");
        expect(result).toBeInstanceOf(Date);
        expect(result.getTime()).toBe(1700000000000);
    });

    it("不同时间戳返回不同 Date", () => {
        const result1 = timeStampToTime("1000000000000");
        const result2 = timeStampToTime("2000000000000");
        expect(result1.getTime()).not.toBe(result2.getTime());
    });
});

// ==================== haversine ====================
describe("haversine", () => {
    it("两点距离为 0（相同坐标）", () => {
        const result = haversine(113.32, 23.14, 113.32, 23.14);
        expect(result).toBe(0);
    });

    it("北京到上海的距离约为 1000-1200 km", () => {
        // 北京：116.40, 39.90
        // 上海：121.47, 31.23
        const result = haversine(116.4, 39.9, 121.47, 31.23);
        // 约 1060 km
        expect(result).toBeGreaterThan(1000000); // > 1000 km
        expect(result).toBeLessThan(1200000); // < 1200 km
    });

    it("广州到深圳的距离约为 100-150 km", () => {
        // 广州：113.32, 23.14
        // 深圳：114.07, 22.62
        const result = haversine(113.32, 23.14, 114.07, 22.62);
        expect(result).toBeGreaterThan(90000); // > 90 km
        expect(result).toBeLessThan(150000); // < 150 km
    });
});
