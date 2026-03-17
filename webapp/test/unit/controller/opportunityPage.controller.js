/*global QUnit*/

sap.ui.define([
	"opportunityform/opportunityFront/controller/opportunityPage.controller"
], function (Controller) {
	"use strict";

	QUnit.module("opportunityPage Controller");

	QUnit.test("I should test the opportunityPage controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
