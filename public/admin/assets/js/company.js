function editCompany(id, name, number, address, email, logo) {
    $("#edit_company_name").val(name);
    $("#edit_company_number").val(number);
    $("#edit_company_address").val(address);
    $("#edit_company_email").val(email);

    const preview = document.getElementById("editLogoPreview");

    if (logo && logo !== "") {
        preview.src = "/" + logo; // public path
        preview.style.display = "block";
    } else {
        preview.src = "";
        preview.style.display = "none";
    }

    $("#editCompanyForm").attr("action", "/company-management/" + id);

    new bootstrap.Modal(document.getElementById("editCompanyModal")).show();
}

function confirmDelete(id) {
    Swal.fire({
        title: "आपण खात्री आहात का?",
        text: "ही कंपनी हटवली जाईल!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        confirmButtonText: "होय, हटवा!",
        cancelButtonText: "रद्द करा",
    }).then((result) => {
        if (result.isConfirmed) {
            document.getElementById("delete-form-" + id).submit();
        }
    });
}

$(function () {
    // ---------- helper: toast alert ----------
    function showAlert(title, message, icon = "success") {
        if (typeof Swal !== "undefined") {
            Swal.fire({
                title: title || "",
                text: message || "",
                icon: icon || "success",
                timer: 2000,
                showConfirmButton: false,
                toast: true,
                position: "top-end",
            });
        } else {
            alert((title ? title + " - " : "") + (message || ""));
        }
    }

    // DataTable init
    var companyTable = null;
    var searchDebounceTimer = null;
    if ($(".companyList").length) {
        if ($.fn.DataTable.isDataTable(".companyList"))
            $(".companyList").DataTable().clear().destroy();
        companyTable = $(".companyList").DataTable({
            serverSide: true,
            processing: true,
            responsive: true,
            ajax: {
                url: window.location.href,
                type: "GET",
            },
            dom:
                "<'row mb-2'<'col-sm-6'l><'col-sm-6 text-end'B>>" +
                "rt" +
                "<'row mt-2'<'col-sm-6'i><'col-sm-6'p>>",
            buttons: [
                {
                    text: '<i class="bi bi-search me-1"></i>',
                    attr: { "data-bs-toggle": "tooltip", title: "Search" },
                    action: function (e, dt, node, config) {
                        $("#customSearchContainer").toggle();
                        if ($("#customSearchContainer").is(":visible")) {
                            $("#customSearchInput").focus();
                        } else {
                            $("#customSearchInput").val("");
                            companyTable.search("").draw();
                        }
                    },
                },
                {
                    text: '<i class="bi bi-trash me-1"></i>',
                    attr: {
                        "data-bs-toggle": "tooltip",
                        title: "Delete selected",
                    },
                    action: function (e, dt, node, config) {
                        var ids = [];
                        $(".row-checkbox:checked").each(function () {
                            ids.push($(this).data("id"));
                        });
                        if (!ids.length) {
                            showAlert(
                                "No selection",
                                "Please select at least one company to delete",
                                "warning"
                            );
                            return;
                        }
                        Swal.fire({
                            title: "Confirm delete",
                            text:
                                "Delete " +
                                ids.length +
                                " selected company(s)?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonText: "Yes, delete",
                            cancelButtonText: "Cancel",
                        }).then(function (result) {
                            if (result.isConfirmed) {
                                $.ajax({
                                    url: "/company-management/bulk-delete",
                                    method: "POST",
                                    data: {
                                        _token: $(
                                            'meta[name="csrf-token"]'
                                        ).attr("content"),
                                        ids: ids,
                                    },
                                    success: function (res) {
                                        if (res.success) {
                                            showAlert(
                                                "Deleted",
                                                res.message ||
                                                    "Companies deleted",
                                                "success"
                                            );
                                            companyTable.ajax.reload(
                                                null,
                                                false
                                            );
                                        } else {
                                            showAlert(
                                                "Error",
                                                res.message ||
                                                    "Failed to delete",
                                                "error"
                                            );
                                        }
                                    },
                                    error: function () {
                                        showAlert(
                                            "Error",
                                            "Failed to delete companies",
                                            "error"
                                        );
                                    },
                                });
                            }
                        });
                    },
                },
            ],
            columns: [
                {
                    data: "checkbox",
                    name: "checkbox",
                    orderable: false,
                    searchable: false,
                    render: function (data, type, row, meta) {
                        return (
                            '<input type="checkbox" class="row-checkbox form-check-input" data-id="' +
                            row.id +
                            '">'
                        );
                    },
                    width: "30px",
                },
                { data: "DT_RowIndex", orderable: false, searchable: false },
                { data: "company_name" },
                { data: "company_number" },
                { data: "company_address" },
                { data: "company_email" },
                { data: "action", orderable: false, searchable: false },
            ],
            order: [[1, "desc"]],
            drawCallback: function (settings) {
                $("#selectAllCompany").prop("checked", false);
                try {
                    var tooltipTriggerList = [].slice.call(
                        document.querySelectorAll('[data-bs-toggle="tooltip"]')
                    );
                    tooltipTriggerList.forEach(function (el) {
                        if (
                            typeof bootstrap !== "undefined" &&
                            bootstrap.Tooltip
                        ) {
                            if (!el._bsTooltip) {
                                new bootstrap.Tooltip(el);
                            }
                        }
                    });
                } catch (e) {}
            },
        });

        window.companyTable = companyTable;
    }

    // Select All / Row checkbox handling
    $(document).on("change", "#selectAllCompany", function () {
        var checked = $(this).prop("checked");
        $(".row-checkbox").prop("checked", checked);
    });

    $(document).on("change", ".row-checkbox", function () {
        var total = $(".row-checkbox").length;
        var checked = $(".row-checkbox:checked").length;
        $("#selectAllCompany").prop("checked", total === checked);
    });

    // Custom Search input handling
    $(document).on("input", "#customSearchInput", function () {
        var val = $(this).val();
        $("#customSearchClear").css("visibility", val ? "visible" : "hidden");
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
            if (companyTable) companyTable.search(val).draw();
        }, 300);
    });

    $(document).on("click", "#customSearchClear", function () {
        $("#customSearchInput").val("");
        $("#customSearchClear").css("visibility", "hidden");
        if (companyTable) companyTable.search("").draw();
        $("#customSearchInput").focus();
    });

    // Edit and Delete actions
    $(document).on("click", ".edit-company", function (e) {
        e.preventDefault();
        var id = $(this).data("id");
        // Fetch data via AJAX
        $.get("/company-management/" + id + "/edit", function (data) {
            if (data.company) {
                editCompany(
                    data.company.id,
                    data.company.company_name,
                    data.company.company_number,
                    data.company.company_address,
                    data.company.company_email,
                    data.company.company_logo
                );
            }
        });
    });

    $(document).on("click", ".delete-company", function (e) {
        e.preventDefault();
        var id = $(this).data("id");
        var name = $(this).data("name");
        Swal.fire({
            title: "Are you sure?",
            text: "Delete " + name + "?",
            icon: "warning",
            showCancelButton: true,
        }).then(function (res) {
            if (res.isConfirmed) {
                $.ajax({
                    url: "/company-management/" + id,
                    type: "DELETE",
                    data: {
                        _token: $('meta[name="csrf-token"]').attr("content"),
                    },
                    success: function (resp) {
                        if (resp.success) {
                            showAlert(
                                "Success",
                                resp.message || "Deleted",
                                "success"
                            );
                            if (window.companyTable)
                                window.companyTable.ajax.reload(null, false);
                        } else {
                            showAlert(
                                "Error",
                                resp.message || "Failed",
                                "error"
                            );
                        }
                    },
                    error: function () {
                        showAlert("Error", "Failed to delete", "error");
                    },
                });
            }
        });
    });
});
function previewLogo(input, previewId) {
    const preview = document.querySelector(previewId);
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = function (e) {
            preview.src = e.target.result;
            preview.style.display = "block";
        };
        reader.readAsDataURL(input.files[0]);
    }
}
