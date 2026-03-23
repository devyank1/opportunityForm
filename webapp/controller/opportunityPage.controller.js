sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/BindingMode",
    "sap/m/MessageToast"
], function (Controller, JSONModel, BindingMode, MessageToast) {
    "use strict";

    return Controller.extend("opportunityform.opportunityFront.controller.opportunityPage", {
        onInit: function () {
            var oModel = new JSONModel({
                account: {
                    name: "",
                    industry: "",
                    website: ""
                },
                contact: {
                    firstName: "",
                    lastName: "",
                    email: "",
                    phone: ""
                },
                opportunity: {
                    name: "",
                    value: "",
                    currency: "BRL",
                    stage: "Prospecting",
                    closeDate: "",
                    probability: 10,
                    notes: ""
                },
                activity: {
                    type: "Call",
                    subject: "",
                    description: "",
                    dueDate: "",
                    done: false
                }
            });

            oModel.setDefaultBindingMode(BindingMode.TwoWay);
            this.getView().setModel(oModel, "form");
        },

        onStageChange: function (oEvent) {
            var sStage = oEvent.getSource().getSelectedKey();
            var iProbability = 0;

            switch (sStage) {
                case "Prospecting":
                    iProbability = 10;
                    break;
                case "Qualification":
                    iProbability = 25;
                    break;
                case "Proposal":
                    iProbability = 50;
                    break;
                case "Negotiation":
                    iProbability = 75;
                    break;
                case "ClosedWon":
                    iProbability = 100;
                    break;
                case "ClosedLost":
                    iProbability = 0;
                    break;
                default:
                    iProbability = 0;
            }

            this.getView().getModel("form").setProperty("/opportunity/probability", iProbability);
        },

        onSave: async function () {
            var oData = this.getView().getModel("form").getData();

            const payload = {
            name: oData.opportunity.name,
            value: oData.opportunity.value ? Number(oData.opportunity.value) : null,
            currency: oData.opportunity.currency,
            stage: oData.opportunity.stage,
            closeDate: oData.opportunity.closeDate || null,
            probability: oData.opportunity.probability,
            notes: oData.opportunity.notes
            };

            try {
                const oAccountResponse = await fetch("/odata/v4/OpportunityService/Accounts", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        name: oData.account.name,
                        industry: oData.account.industry,
                        website: oData.account.website
                    })
                });

                if (!oAccountResponse.ok) {
                    throw new Error("Erro ao criar empresa");
                }

                const oAccountResult = await oAccountResponse.json();
                const sAccountId = oAccountResult.ID || oAccountResult.id;

                const oContactResponse = await fetch("/odata/v4/OpportunityService/Contacts", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        firstName: oData.contact.firstName,
                        lastName: oData.contact.lastName,
                        email: oData.contact.email,
                        phone: oData.contact.phone,
                        account_ID: sAccountId
                    })
                });

                if (!oContactResponse.ok) {
                    throw new Error("Erro ao criar contato");
                }

                const oContactResult = await oContactResponse.json();
                const sContactId = oContactResult.ID || oContactResult.id;

                const oOpportunityResponse = await fetch("/odata/v4/OpportunityService/Opportunities", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        name: oData.opportunity.name,
                        value: parseFloat(oData.opportunity.value),
                        currency: oData.opportunity.currency,
                        stage: oData.opportunity.stage,
                        closeDate: oData.opportunity.closeDate,
                        notes: oData.opportunity.notes,
                        account_ID: sAccountId,
                        contact_ID: sContactId
                    })
                });

                if (!oOpportunityResponse.ok) {
                    throw new Error("Erro ao criar oportunidade");
                }

                const oOpportunityResult = await oOpportunityResponse.json();
                const sOpportunityId = oOpportunityResult.ID || oOpportunityResult.id;

                const oActivityResponse = await fetch("/odata/v4/OpportunityService/Activities", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        type: oData.activity.type,
                        subject: oData.activity.subject,
                        description: oData.activity.description,
                        dueDate: oData.activity.dueDate,
                        done: oData.activity.done,
                        opportunity_ID: sOpportunityId
                    })
                });

                if (!oActivityResponse.ok) {
                    throw new Error("Erro ao criar atividade");
                }

                MessageToast.show("Cadastro salvo com sucesso");
                console.log("Tudo salvo com sucesso");

            } catch (oError) {
                console.error(oError);
                MessageToast.show("Erro ao salvar cadastro");
            }
        }
    });
});