sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/unified/DateTypeRange"
], function (Controller, JSONModel, MessageToast, MessageBox, Filter, FilterOperator, DateTypeRange) {
    "use strict";

    return Controller.extend("project1.controller.Main", {

        onInit: function () {
            // Local model for form and UI state
            var oLocalModel = new JSONModel({
                formTitle: "Add Employee",
                isEditMode: false,
                form: {
                    EmployeeID: "",
                    Name: "",
                    Email: "",
                    PhoneNumber: "",
                    Department: "",
                    Salary: "",
                    Country: "United States",
                    JoiningDate: ""
                },
                dashboard: {
                    total: 0,
                    departments: 0,
                    active: 0
                },
                countries: [
                    { key: "United States", text: "United States" },
                    { key: "United Kingdom", text: "United Kingdom" },
                    { key: "Canada", text: "Canada" },
                    { key: "Australia", text: "Australia" },
                    { key: "Germany", text: "Germany" },
                    { key: "France", text: "France" },
                    { key: "India", text: "India" },
                    { key: "Japan", text: "Japan" },
                    { key: "Brazil", text: "Brazil" },
                    { key: "South Africa", text: "South Africa" }
                ]
            });
            this.getView().setModel(oLocalModel, "local");

            // wait for the main model to be loaded
            var oOwnerComponent = this.getOwnerComponent();
            var oModel = oOwnerComponent.getModel();
            
            if (oModel) {
                oModel.attachRequestCompleted(this._updateDashboard.bind(this));
            }

            // set calendar legend
            var oLeg = this.byId("calendarLegend");
            if (oLeg) {
                oLeg.addItem(new sap.ui.unified.CalendarLegendItem({
                    type: "Type01",
                    text: "Joining Date"
                }));
                oLeg.addItem(new sap.ui.unified.CalendarLegendItem({
                    type: "Type02",
                    text: "Leave Date"
                }));
            }
        },

        onAfterRendering: function () {
            // timeout to make sure data is loaded before updating local model dashboard / calendar properties
            var that = this;
            setTimeout(function() {
                that._updateDashboard();
                that._updateCalendar();
            }, 600);
        },

        _updateDashboard: function () {
            var oModel = this.getView().getModel();
            if (!oModel) return;
            var aEmployees = oModel.getProperty("/Employees") || [];
            
            var iTotal = aEmployees.length;
            var aDepts = [];
            var iActive = 0;
            
            aEmployees.forEach(function (emp) {
                if (aDepts.indexOf(emp.Department) === -1) {
                    aDepts.push(emp.Department);
                }
                if (emp.Status === "Active") {
                    iActive++;
                }
            });

            var oLocalModel = this.getView().getModel("local");
            oLocalModel.setProperty("/dashboard/total", iTotal);
            oLocalModel.setProperty("/dashboard/departments", aDepts.length);
            oLocalModel.setProperty("/dashboard/active", iActive);
        },

        _updateCalendar: function() {
            var oCal = this.byId("employeeCalendar");
            if (!oCal) return;
            oCal.removeAllSpecialDates();
            var oModel = this.getView().getModel();
            if (!oModel) return;
            var aEmployees = oModel.getProperty("/Employees") || [];
            
            aEmployees.forEach(function(emp) {
                if(emp.JoiningDate) {
                    var oDate = new Date(emp.JoiningDate);
                    // normalize timezone offset impacts
                    oDate.setMinutes(oDate.getMinutes() + oDate.getTimezoneOffset());
                    oCal.addSpecialDate(new DateTypeRange({
                        startDate: oDate,
                        type: "Type01",
                        tooltip: emp.Name + " joined"
                    }));
                }
            });
            
            // Add a mock leave date
            var oLeaveDate = new Date();
            oLeaveDate.setDate(oLeaveDate.getDate() + 2);
            oCal.addSpecialDate(new DateTypeRange({
                startDate: oLeaveDate,
                type: "Type02",
                tooltip: "Upcoming Leave"
            }));
        },

        onClearForm: function () {
            var oLocalModel = this.getView().getModel("local");
            oLocalModel.setProperty("/formTitle", "Add Employee");
            oLocalModel.setProperty("/isEditMode", false);
            oLocalModel.setProperty("/form", {
                EmployeeID: "",
                Name: "",
                Email: "",
                PhoneNumber: "",
                Department: "",
                Salary: "",
                Country: "United States",
                JoiningDate: ""
            });
        },

        onSaveEmployee: function () {
            var oLocalModel = this.getView().getModel("local");
            var oFormData = oLocalModel.getProperty("/form");

            // Validations
            if (!oFormData.EmployeeID || !oFormData.Name || !oFormData.Email || !oFormData.Department || !oFormData.JoiningDate) {
                MessageBox.error("Please fill in all required fields.");
                return;
            }

            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/Employees") || [];
            var bEditMode = oLocalModel.getProperty("/isEditMode");

            if (bEditMode) {
                // Update existing
                var iIndex = -1;
                for (var i = 0; i < aEmployees.length; i++) {
                    if (aEmployees[i].EmployeeID === oFormData.EmployeeID) {
                        iIndex = i;
                        break;
                    }
                }
                
                if (iIndex !== -1) {
                    aEmployees[iIndex] = Object.assign({}, oFormData, { Status: "Active" });
                    MessageToast.show("Employee updated successfully");
                }
            } else {
                // Check if duplicate ID
                var oExists = null;
                for (var j = 0; j < aEmployees.length; j++) {
                    if (aEmployees[j].EmployeeID === oFormData.EmployeeID) {
                        oExists = aEmployees[j];
                        break;
                    }
                }
                
                if (oExists) {
                    MessageBox.error("Employee ID already exists!");
                    return;
                }
                // Add new
                aEmployees.push(Object.assign({}, oFormData, { Status: "Active" }));
                MessageToast.show("Employee added successfully");
            }

            oModel.setProperty("/Employees", aEmployees);
            this._updateDashboard();
            this._updateCalendar();
            this.onClearForm();
        },

        onEditEmployee: function (oEvent) {
            var oButton = oEvent.getSource();
            var oContext = oButton.getBindingContext();
            var oEmployeeData = oContext.getObject();

            var oLocalModel = this.getView().getModel("local");
            oLocalModel.setProperty("/formTitle", "Update Employee");
            oLocalModel.setProperty("/isEditMode", true);
            oLocalModel.setProperty("/form", Object.assign({}, oEmployeeData));
            MessageToast.show("Edit details loaded into form");
        },

        onDeleteEmployee: function (oEvent) {
            var oButton = oEvent.getSource();
            var oContext = oButton.getBindingContext();
            var sPath = oContext.getPath();
            // Expected path: /Employees/index
            var parts = sPath.split("/");
            var iIndex = parseInt(parts[parts.length - 1], 10);
            
            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/Employees");

            MessageBox.confirm("Are you sure you want to delete this employee?", {
                title: "Confirm Deletion",
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        aEmployees.splice(iIndex, 1);
                        oModel.setProperty("/Employees", aEmployees);
                        MessageToast.show("Employee deleted");
                        this._updateDashboard();
                        this._updateCalendar();
                    }
                }.bind(this)
            });
        },

        onViewProfile: function (oEvent) {
            var oContext = oEvent.getSource().getBindingContext();
            var oEmployeeData = oContext.getObject();
            var sDetails = "Name: " + oEmployeeData.Name + 
                "\nEmail: " + oEmployeeData.Email + 
                "\nPhone: " + oEmployeeData.PhoneNumber +
                "\nDepartment: " + oEmployeeData.Department +
                "\nJoining Date: " + oEmployeeData.JoiningDate +
                "\nCountry: " + oEmployeeData.Country;
                
            MessageBox.information(sDetails, {
                title: "Employee Profile: " + oEmployeeData.EmployeeID
            });
        },

        onSearch: function (oEvent) {
            var sQuery = oEvent.getParameter("newValue");
            var aFilter = [];
            if (sQuery && sQuery.length > 0) {
                aFilter.push(new Filter({
                    filters: [
                        new Filter("Name", FilterOperator.Contains, sQuery),
                        new Filter("EmployeeID", FilterOperator.Contains, sQuery)
                    ],
                    and: false
                }));
            }
            var oTable = this.byId("employeeTable");
            var oBinding = oTable.getBinding("items");
            oBinding.filter(aFilter, "Application");
        },

        onSort: function () {
            var oTable = this.byId("employeeTable");
            var oBinding = oTable.getBinding("items");
            var aSorters = [];
            
            var bDescending = this._bSortDesc;
            this._bSortDesc = !bDescending;
            
            aSorters.push(new sap.ui.model.Sorter("Name", bDescending));
            oBinding.sort(aSorters);
            MessageToast.show("Employees sorted by Name " + (bDescending ? "Descending" : "Ascending"));
        },

        onFilter: function () {
            if (!this.pDialog) {
                var oView = this.getView();
                var that = this;
                var oDialog = new sap.m.SelectDialog({
                    title: "Filter by Department",
                    search: function(oEvent) {
                        var sValue = oEvent.getParameter("value");
                        var oFilter = new Filter("title", FilterOperator.Contains, sValue);
                        oEvent.getSource().getBinding("items").filter([oFilter]);
                    },
                    confirm: function(oEvent) {
                        var aContexts = oEvent.getParameter("selectedContexts");
                        var aFilters = [];
                        if (aContexts && aContexts.length) {
                            var sPath = aContexts[0].getPath();
                            var oObject = oView.getModel("local").getProperty(sPath);
                            aFilters.push(new Filter("Department", FilterOperator.EQ, oObject.title));
                        }
                        var oTable = that.byId("employeeTable");
                        oTable.getBinding("items").filter(aFilters);
                        MessageToast.show("Table filtered");
                    },
                    cancel: function() {
                        var oTable = that.byId("employeeTable");
                        oTable.getBinding("items").filter([]);
                        MessageToast.show("Filter cleared");
                    }
                });
                
                var oDeptsModel = new JSONModel({
                    items: [
                        { title: "IT" },
                        { title: "HR" },
                        { title: "Finance" },
                        { title: "Marketing" },
                        { title: "Sales" }
                    ]
                });
                oDialog.setModel(oDeptsModel, "local");
                oDialog.bindAggregation("items", {
                    path: "local>/items",
                    template: new sap.m.StandardListItem({
                        title: "{local>title}"
                    })
                });
                this.pDialog = oDialog;
                oView.addDependent(this.pDialog);
            }
            this.pDialog.open();
        },

        onDateSelect: function(oEvent) {
            var oCal = oEvent.getSource();
            var aSelectedDates = oCal.getSelectedDates();
            if (aSelectedDates.length > 0) {
                var oDate = aSelectedDates[0].getStartDate();
                MessageToast.show("Selected Date: " + oDate.toLocaleDateString());
            }
        }

    });
});
