sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History",
    "sap/ui/model/json/JSONModel"
], function (Controller, History, JSONModel) {
    "use strict";

    return Controller.extend("project1.controller.View2", {
        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteView2").attachPatternMatched(this._onObjectMatched, this);
            
            // Create a JSON model and attach it to the view
            this.oModel = new JSONModel({
                id: "",
                name: "",
                dept: "",
                date: ""
            });
            this.getView().setModel(this.oModel, "summaryModel");
        },

        _onObjectMatched: function (oEvent) {
            var oArgs = oEvent.getParameter("arguments");
            this.oModel.setData({
                id: window.decodeURIComponent(oArgs.id),
                name: window.decodeURIComponent(oArgs.name),
                dept: window.decodeURIComponent(oArgs.dept),
                date: window.decodeURIComponent(oArgs.date)
            });
        },

        onNavBack: function () {
            var oHistory = History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("RouteView1", {}, true);
            }
        },

        onGoToView3: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteView3");
        }
    });
});
