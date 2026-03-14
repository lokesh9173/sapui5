sap.ui.define([
    "sap/ui/core/mvc/Controller"
], function (Controller) {
    "use strict";

    return Controller.extend("project1.controller.View3", {
        onInit: function () {
        },

        onBackToHome: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            // Clear the history when returning to start
            oRouter.navTo("RouteView1", {}, true); // Replace history to prevent going back to success
        }
    });
});
