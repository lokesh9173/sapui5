sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("project1.controller.View1", {

        onGoToView2: function () {
            var sId = this.byId("empId").getValue();
            var sName = this.byId("empName").getValue();
            var sDept = this.byId("empDept").getSelectedItem().getText();
            var sDate = this.byId("empDate").getValue();

            if (!sId || !sName || !sDate) {
                MessageToast.show("Please fill out all required fields.");
                return;
            }

            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteView2", {
                id: window.encodeURIComponent(sId),
                name: window.encodeURIComponent(sName),
                dept: window.encodeURIComponent(sDept),
                date: window.encodeURIComponent(sDate)
            });
        },

        onNavBack: function () {
            window.history.go(-1);
        }

    });
});
