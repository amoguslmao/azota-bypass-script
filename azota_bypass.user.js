// ==UserScript==
// @name         Bypass Azota Exam
// @namespace    http://tampermonkey.net/
// @version      0.4
// @description  Bypass the access restrictions when taking tests on Azota.
// @author       amoguslmao.
// @match        https://azota.vn/*
// @icon         https://239114911.e.cdneverest.net/cdnazota/azt-assets/core-mod-assets/images/favicon.ico
// @downloadURL  https://github.com/amoguslmao/azota-bypass-script/raw/refs/heads/main/azota_bypass.user.js
// @updateURL    https://github.com/amoguslmao/azota-bypass-script/raw/refs/heads/main/azota_bypass.user.js
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
	"use strict";
	console.log("Bypass Azota Exam is running...");

	const handlers = [
		{
			pattern: /^https?:\/\/aiapi\.azota\.vn\/ai\/api\/v1\/student-practice\/can-attempt-exam/,
			execute: (data) => {
				data.value = true;
			},
		},
		{
			pattern: /^https:\/\/azt-testbank-api\.azota\.vn\/api\/FrontVip\/CheckVipObject\?.*?\bobjectType=exam\b.*$/,
			execute: (data) => {
				data.data = true;
			},
		},
		{
			pattern: /^https:\/\/azt-testbank-api\.azota\.vn\/api\/FrontExam\/MustViewAds(\?.*)?$/,
			execute: (data) => {
				data.data = false;
			},
		},
	];

	function modifyResponse(xhr) {
		if (xhr.readyState !== XMLHttpRequest.DONE) return;

		const handler = handlers.find((h) => h.pattern.test(xhr._url));
		if (!handler) return;

		console.log(`✅ Overriding: ${xhr._url}`);

		const data = JSON.parse(xhr.responseText);
		handler.execute(data);

		data.changedBy = "amoguslmao.";
		xhr._fakeResponseText = JSON.stringify(data);

		console.log("📃 Overrode data:", data);
	}

	function initBypassListener(xhr) {
		if (xhr.__bypassListenerAdded) return;
		xhr.__bypassListenerAdded = true;
		xhr.addEventListener("readystatechange", () => modifyResponse(xhr));
	}

	const originalOpen = XMLHttpRequest.prototype.open;
	XMLHttpRequest.prototype.open = function (method, url) {
		this._url = url;
		initBypassListener(this);
		return originalOpen.apply(this, arguments);
	};

	const originalSend = XMLHttpRequest.prototype.send;
	XMLHttpRequest.prototype.send = function () {
		return originalSend.apply(this, arguments);
	};

	const origResponseTextGetter = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "responseText").get;
	Object.defineProperty(XMLHttpRequest.prototype, "responseText", {
		get: function () {
			return this._fakeResponseText ?? origResponseTextGetter.call(this);
		},
	});

	const origResponseGetter = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, "response").get;
	Object.defineProperty(XMLHttpRequest.prototype, "response", {
		get: function () {
			return this._fakeResponseText ? JSON.parse(this._fakeResponseText) : origResponseGetter.call(this);
		},
	});
})();
