/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file jwt.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/18 12:56
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import jwt from "jsonwebtoken";


const SECRET = process.env.JWT_SECRET || "g9ZWHtxL6tAQri8sBtVHFI9066SbVM9SpRJQlp3LbAs=";
const EXPIRATION = 86400000; // 24h

export function generateToken(employeeId: number, empNo: string): string {
    return jwt.sign({ employeeId, empNo }, SECRET, { expiresIn: EXPIRATION / 1000 });
}

export function verifyToken(token: string): { employeeId: number; empNo: string } | null {
    try {
        const decoded = jwt.verify(token, SECRET) as any;

        return { employeeId: decoded.employeeId, empNo: decoded.empNo };
    } catch {
        return null;
    }
}

// 从 Authorization 头提取 token 并解析
export function extractUserFromRequest(request: any): { employeeId: number; empNo: string } | null {
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) return null;

    const token = authHeader.slice(7);

    return verifyToken(token);
}
