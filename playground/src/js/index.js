import '../assets/styles.scss';
import $ from './jquery.js';

class App {
	constructor() {
		this.webAppDomain = 'http://localhost:5173/addons/hwm/';
		this.token =
			'eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOm51bGwsImlzcyI6Imh0dHBzOi8vc3RjbS5zb2NpYWxsYWJzLmJpei9hdXRoZW50aWNhdGUiLCJpYXQiOjE3NjA2MzM4NDQsImV4cCI6MTc2MDYzNzQ0NCwibmJmIjoxNzYwNjMzODQ0LCJqdGkiOiJZQTBweE1nM3MxTU5WejI5In0.aHLptJaof7K82Uxjq7lHNM686pYbovLrhw50L1C8ejs';
	}

	run() {
		const webAppURL = `${this.webAppDomain}?jwt=${this.token}`;
		$('#webAppIFrame').attr('src', webAppURL);

		this.setEventListeners();
		this.setupMessageListener();
	}

	setEventListeners() {
		// Navigation links
		$(".iframeRouteLink").off('click').on('click', this.navigateToIframeRoute.bind(this));

		// Test buttons
		$('#testReadyMessage').off('click').on('click', this.testReadyMessage.bind(this));
		$('#testUserUpdate').off('click').on('click', this.testUserUpdate.bind(this));
		$('#testLogout').off('click').on('click', this.testLogout.bind(this));
	}

	setupMessageListener() {
		// Listen for messages from the iframe
		window.addEventListener('message', (event) => {
			// Remove trailing slash and check origin
			const expectedOrigin = this.webAppDomain.replace(/\/$/, '');
			if (event.origin !== expectedOrigin) return;

			const { type, path, data } = event.data;

			switch (type) {
				case 'ADDON_READY':
					console.log('Promoter Addon is ready!');
					$('#status').text('Addon Connected').css('color', 'green');
					break;
				case 'ROUTE_CHANGED':
					console.log('Route changed to:', path);
					this.highlightActiveRoute(path);
					break;
				case 'USER_ACTION':
					console.log('User action:', data);
					break;
				default:
					console.log('Message from addon:', event.data);
			}
		});
	}

	navigateToIframeRoute(event) {
		const iframe = document.getElementById('webAppIFrame');
		const iFrameRoute = $(event.target).data("route");

		console.log('Navigating to:', iFrameRoute);

		// Send navigation message to iframe
		iframe.contentWindow.postMessage({
			type: 'NAVIGATE',
			path: iFrameRoute
		}, this.webAppDomain);

		// Visual feedback
		this.highlightActiveRoute(iFrameRoute);
	}

	highlightActiveRoute(path) {
		// Remove active class from all links
		$('.iframeRouteLink').removeClass('active');

		// Add active class to current route
		$(`.iframeRouteLink[data-route="${path}"]`).addClass('active');
	}

	testReadyMessage() {
		const iframe = document.getElementById('webAppIFrame');
		iframe.contentWindow.postMessage({ type: 'ADDON_READY' }, this.webAppDomain);
		console.log('Sent ready message test');
	}

	testUserUpdate() {
		const iframe = document.getElementById('webAppIFrame');
		const testUser = {
			id: '2',
			name: 'Test User from Parent',
			email: 'test@parent.com',
			avatar: '/test-avatar.jpg'
		};

		iframe.contentWindow.postMessage({
			type: 'SET_USER',
			user: testUser
		}, this.webAppDomain);

		console.log('Sent user update test:', testUser);
	}

	testLogout() {
		const iframe = document.getElementById('webAppIFrame');
		iframe.contentWindow.postMessage({ type: 'LOGOUT' }, this.webAppDomain);
		console.log('Sent logout test');
	}
}

const app = new App();

document.addEventListener('DOMContentLoaded', () => {
	app.run();
});
