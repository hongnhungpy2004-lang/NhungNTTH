/*global QUnit*/

sap.ui.define([
	"contract/controller/contractList.controller"
], function (Controller) {
	"use strict";

	QUnit.module("contractList Controller");

	QUnit.test("I should test the contractList controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
