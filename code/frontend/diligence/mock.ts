/*
 * Copyright (c) 2026 NFUPT4. All rights reserved.
 * This source code is licensed under the CC BY-NC-SA
 * (Creative Commons Attribution-NonCommercial-NoDerivatives) License.
 * This software is protected by copyright law. Reproduction, distribution, or use for commercial
 * purposes is prohibited without the organization's permission. If you have any questions or require
 * permission, please contact NFUPT4 https://gitee.com/nfupt4.
 */

/**
 * @file mock.ts
 * @author edocsitahw
 * @version 1.1
 * @date 2026/05/19 22:53
 * @desc
 * @copyright CC BY-NC-SA 2026. All rights reserved.
 * */
import { IncomingMessage, ServerResponse } from 'node:http';


function logMockRequest(req: IncomingMessage, res: ServerResponse, msg?: string) {
    const ip = req.socket.remoteAddress || "unknown";
    const method = req.method || "GET";
    const url = req.url || "/";
    const httpVersion = req.httpVersion || "1.1";
    const statusCode = res.statusCode || 200;

    const timeFormatted = formatLogTime(new Date());

    console.log(`${ip} - - [${timeFormatted}] "${method} ${url} HTTP/${httpVersion}" ${statusCode}`, msg ? ` - ${msg}` : "");
}

// 格式化时间为 Apache 风格：20/May/2026:20:27:24
function formatLogTime(date: Date): string {
    const day = date.getDate().toString().padStart(2, "0");
    const month = date.toLocaleString("en", { month: "short" });
    const year = date.getFullYear();
    const time = date.toTimeString().slice(0, 8);

    return `${day}/${month}/${year}:${time}`;
}


/**
 * 解析请求体（支持 JSON）
 */
function parseRequestBody(req: IncomingMessage) {
    return new Promise((resolve, reject) => {
        let data = '';

        req.on('data', chunk => { data += chunk; });

        req.on('end', () => {
            try {
                resolve(data ? JSON.parse(data) : undefined);
            } catch (e) {
                reject(e);
            }
        });
        req.on('error', reject);
    });
}

/**
 * 匹配路由（支持 :param 动态参数）
 */
function findMatchingRoute(routes, url, method) {
    const pathname = url.split('?')[0];

    for (const route of routes) {
        if (route.method !== method) continue;
        if (route.url === pathname) return route;
        const pattern = route.url.replace(/:[^/]+/g, '([^/]+)');
        const regex = new RegExp(`^${pattern}$`);

        if (regex.test(pathname)) return route;
    }

    return null;
}

/**
 * 提取路径参数
 */
function extractPathParams(routeUrl, actualUrl) {
    const routeParts = routeUrl.split('/');
    const actualParts = actualUrl.split('?')[0].split('/');
    const params = {};

    for (let i = 0; i < routeParts.length; i++) {
        if (routeParts[i].startsWith(':')) {
            const paramName = routeParts[i].slice(1);

            params[paramName] = actualParts[i] || '';
        }
    }

    return params;
}

/**
 * 自定义 Mock 插件
 * @param {Object} options - 配置选项
 * @param {string} options.mockEntry - Mock 入口文件路径，相对于项目根目录，默认 './src/mock/api.ts'
 * @param {string} options.apiPrefix - API 前缀，默认 '/api/v1'
 * @param {boolean} options.enable - 是否启用，默认 command === 'serve'
 */
export default function customMockPlugin(options = {}) {
    const {
        mockEntry = './src/mock/api.ts',
        apiPrefix = '/api/v1',
        enable = undefined, // 未指定时自动根据 command 判断
    } = options;

    let routesPromise = null;

    return {
        name: 'vite-plugin-custom-mock',
        configureServer(server) {
            // 确定是否启用
            const isEnabled = enable !== undefined ? enable : server.config.command === 'serve';

            if (!isEnabled) return;

            server.middlewares.use(async (req, res, next) => {
                // 只拦截指定前缀的请求
                if (!req.url?.startsWith(apiPrefix))
                    return next();

                const mockConsole = (msg?: string) => logMockRequest(req, res, msg);

                // 懒加载 Mock 路由表
                if (!routesPromise)
                    routesPromise = server.ssrLoadModule(mockEntry).then(mod => mod.default);

                const routes = await routesPromise;

                const route = findMatchingRoute(routes, req.url, req.method);

                mockConsole()

                if (!route)
                    return next();


                // 解析请求体
                let body = undefined;

                if (req.method === 'POST' || req.method === 'PUT')
                    body = await parseRequestBody(req);


                // 解析 query 参数
                const urlObj = new URL(req.url, `http://${req.headers.host}`);
                const query = {};

                urlObj.searchParams.forEach((value, key) => { query[key] = value; });

                // 解析路径参数
                const params = extractPathParams(route.url, req.url);

                const ctx = { body, query, headers: req.headers, params, method: req.method, url: req.url };

                try {
                    const result = await route.response(ctx);

                    console.log('[custom-mock-plugin] 处理结果:', route.url, result);
                    res.setHeader('Content-Type', 'application/json');
                    res.statusCode = 200;
                    res.end(JSON.stringify(result));
                } catch (error) {
                    console.error('[custom-mock-plugin] 处理错误:', error);
                    res.statusCode = 500;
                    res.end(JSON.stringify({ code: 500, msg: 'Mock 内部错误', data: null }));
                }
            });
        },
    };
}
