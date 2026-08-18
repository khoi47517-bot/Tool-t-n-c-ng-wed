// ==UserScript==
// @name         Block Others - Redirect & Lock
// @namespace    http://tampermonkey.net/
// @version      6.0
// @description  Chặn người khác truy cập trang web (redirect + reload loop + popup lock)
// @author       palofsc
// @match        https://vietnamnet.vn/khanh-hoa-duoc-tach-ra-tu-tinh-nao-2350012.html
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // ========== CẤU HÌNH ==========
    const REDIRECT_URL = "https://www.youtube.com/watch?v=dQw4w9WgXcQ"; // Link chuyển hướng (Rickroll)
    const LOCK_SCREEN = true;           // Khóa màn hình không cho cuộn/click
    const POPUP_ALERT = true;           // Hiện thông báo liên tục
    const RELOOD_LOOP = true;           // Tự động reload nếu cố gắng quay lại
    const BLOCK_KEYBOARD = true;        // Chặn phím tắt (F5, Ctrl+U, etc.)

    // ========== 1. CHẶN TRUY CẬP BẰNG REDIRECT ==========
    function redirectAway() {
        if (window.location.href.includes("vietnamnet.vn")) {
            window.location.replace(REDIRECT_URL);
        }
    }

    // ========== 2. CHẶN QUAY LẠI BẰNG RELOAD LOOP ==========
    function lockHistory() {
        if (window.location.href.includes("vietnamnet.vn")) {
            setTimeout(() => {
                window.location.reload();
            }, 500);
        }
    }

    // ========== 3. KHÓA MÀN HÌNH (OVERLAY) ==========
    function createLockOverlay() {
        const overlay = document.createElement("div");
        overlay.id = "lockOverlay";
        overlay.style.cssText = `
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.95);
            color: #ff0000;
            font-family: 'Courier New', monospace;
            font-size: 24px;
            font-weight: bold;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            z-index: 999999;
            cursor: not-allowed;
            backdrop-filter: blur(8px);
            text-align: center;
            padding: 20px;
        `;
        overlay.innerHTML = `
            <div style="font-size:48px;margin-bottom:20px;">🚫</div>
            <div>TRUY CẬP BỊ CHẶN</div>
            <div style="font-size:16px;color:#888;margin-top:20px;">Trang web này đã bị khóa bởi Admin</div>
            <div style="font-size:14px;color:#444;margin-top:10px;">Liên hệ hỗ trợ nếu cần mở lại</div>
        `;
        document.body.innerHTML = "";
        document.body.appendChild(overlay);
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";
    }

    // ========== 4. POPUP ALERT LIÊN TỤC ==========
    function spamAlert() {
        if (!POPUP_ALERT) return;
        setInterval(() => {
            alert("⛔ TRUY CẬP BỊ TỪ CHỐI! Trang này đã bị khóa.");
        }, 3000);
    }

    // ========== 5. CHẶN PHÍM TẮT ==========
    function blockKeyboard() {
        if (!BLOCK_KEYBOARD) return;
        document.addEventListener("keydown", function(e) {
            const forbiddenKeys = ["F5", "F12", "U", "u", "C", "c", "I", "i", "J", "j"];
            if (forbiddenKeys.includes(e.key) || e.ctrlKey || e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                return false;
            }
        });
    }

    // ========== 6. CHẶN CLICK CHUỘT PHẢI ==========
    function blockRightClick() {
        document.addEventListener("contextmenu", function(e) {
            e.preventDefault();
            return false;
        });
    }

    // ========== 7. CHẶN KÉO THẢ VÀ CHỌN VĂN BẢN ==========
    function blockSelect() {
        document.addEventListener("selectstart", function(e) {
            e.preventDefault();
            return false;
        });
        document.addEventListener("dragstart", function(e) {
            e.preventDefault();
            return false;
        });
    }

    // ========== 8. CHẶN CONSOLE DEBUG ==========
    function blockConsole() {
        Object.defineProperty(window, "console", {
            value: console,
            writable: false,
            configurable: false
        });
        console.log = function() {};
        console.warn = function() {};
        console.error = function() {};
        console.info = function() {};
    }

    // ========== KÍCH HOẠT TẤT CẢ ==========
    (function fullLock() {
        // Chặn redirect nếu chưa bị chuyển
        redirectAway();

        // Nếu vẫn còn trên trang (do redirect chưa kịp), thực hiện lock
        if (window.location.href.includes("vietnamnet.vn")) {
            // Overlay phủ toàn màn hình
            createLockOverlay();

            // Popup spam
            spamAlert();

            // Reload loop nếu ai đó cố back
            if (RELOAD_LOOP) {
                lockHistory();
            }

            // Chặn tương tác
            blockKeyboard();
            blockRightClick();
            blockSelect();
            blockConsole();

            // Chặn back/forward bằng history
            history.pushState(null, null, location.href);
            window.addEventListener("popstate", function() {
                history.pushState(null, null, location.href);
            });

            // Chặn đóng tab (cảnh báo)
            window.addEventListener("beforeunload", function(e) {
                e.preventDefault();
                e.returnValue = "Bạn có chắc muốn rời khỏi trang bị khóa?";
            });
        }
    })();

    console.log("[🔒] Web Lock Active - VietnamNet blocked.");
})();
