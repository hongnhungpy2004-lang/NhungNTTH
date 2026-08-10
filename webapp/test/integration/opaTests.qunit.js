/* global QUnit */
QUnit.config.autostart = false;

sap.ui.require(["zfioriapp/test/integration/AllJourneys"
], function () {
	QUnit.start();
});
