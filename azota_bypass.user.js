// ==UserScript==
// @name         Bypass Azota Exam
// @namespace    http://tampermonkey.net/
// @version      0.2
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
	'use strict';
	console.log(`Bypass Azota Exam is running...`);

	const origOpen = XMLHttpRequest.prototype.open;
	XMLHttpRequest.prototype.open = function () {
		this._url = arguments[1];
		return origOpen.apply(this, arguments);
	};

	const origSend = XMLHttpRequest.prototype.send;
	XMLHttpRequest.prototype.send = function () {
		this.addEventListener('readystatechange', function () {
			if (this.readyState !== 4) return;

			const canAttemptExam = /^https?:\/\/aiapi\.azota\.vn\/ai\/api\/v1\/student-practice\/can-attempt-exam/;
			const checkVipObject = /^https:\/\/azt-testbank-api\.azota\.vn\/api\/FrontVip\/CheckVipObject\?.*?\bobjectType=exam\b.*$/;
			const mustViewAds = /^https:\/\/azt-testbank-api\.azota\.vn\/api\/FrontExam\/MustViewAds(\?.*)?$/;

			if (canAttemptExam.test(this._url)) {
				console.log(`✅ Catched the endpoint, overriding to can attempt exam...`);
				console.log(`Current URL:`, this._url);

				const body = this.responseText;
				const data = JSON.parse(body);

				data.value = true;
				data['changedBy'] = "amoguslmao.";

				this._fakeResponseText = JSON.stringify(data);
			}
			else if (checkVipObject.test(this._url)) {
				console.log(`✅ Catched the endpoint, overriding to make user become VIP...`);
				console.log(`Current URL: ${this._url}`);

				const body = this.responseText;
				const data = JSON.parse(body);

				data.data = true;
				data["changedBy"] = "amoguslmao.";

				this._fakeResponseText = JSON.stringify(data);
			}
			else if (mustViewAds.test(this._url)) {
				console.log(`✅ Catched the endpoint, overriding to disable ads...`);
				console.log(`Current URL: ${this._url}`);

				const body = this.responseText;
				const data = JSON.parse(body);

				data.data = false;
				data["changedBy"] = "amoguslmao.";

				this._fakeResponseText = JSON.stringify(data);
			}
		});

		return origSend.apply(this, arguments);
	};

	const origGetResponseText = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'responseText').get;
	Object.defineProperty(XMLHttpRequest.prototype, 'responseText', {
		get: function () {
			if (this._fakeResponseText !== undefined) return this._fakeResponseText;
			return origGetResponseText.call(this);
		},
	});

	const origGetResponse = Object.getOwnPropertyDescriptor(XMLHttpRequest.prototype, 'response').get;
	Object.defineProperty(XMLHttpRequest.prototype, 'response', {
		get() {
			if (this._fakeResponseText !== undefined) {
				return JSON.parse(this._fakeResponseText);
			}
			return origGetResponse.call(this);
		}
	});

})();