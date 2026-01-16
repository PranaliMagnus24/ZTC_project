function editWorkOrder(
    id,
    company_id,
    work_order,
    start_date,
    end_date,
    status
) {
    document.getElementById("edit_company_id").value = company_id;
    document.getElementById("edit_work_order").value = work_order;
    document.getElementById("edit_start_date").value = start_date;
    document.getElementById("edit_end_date").value = end_date;
    document.getElementById("edit_status").value = status;
    document.getElementById("editWorkOrderForm").action =
        "/work-order-management/" + id;
    new bootstrap.Modal(document.getElementById("editWorkOrderModal")).show();
}

function confirmDelete(id) {
    Swal.fire({
        title: "आपण खात्री आहात का?",
        text: "ही वर्क ऑर्डर हटवली जाईल!",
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
    var workOrderTable = null;
    var searchDebounceTimer = null;
    if ($(".workOrderList").length) {
        if ($.fn.DataTable.isDataTable(".workOrderList"))
            $(".workOrderList").DataTable().clear().destroy();
        workOrderTable = $(".workOrderList").DataTable({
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
                            workOrderTable.search("").draw();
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
                                "Please select at least one work order to delete",
                                "warning"
                            );
                            return;
                        }
                        Swal.fire({
                            title: "Confirm delete",
                            text:
                                "Delete " +
                                ids.length +
                                " selected work order(s)?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonText: "Yes, delete",
                            cancelButtonText: "Cancel",
                        }).then(function (result) {
                            if (result.isConfirmed) {
                                $.ajax({
                                    url: "/work-order-management/bulk-delete",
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
                                                    "Work orders deleted",
                                                "success"
                                            );
                                            workOrderTable.ajax.reload(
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
                                            "Failed to delete work orders",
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
                { data: "work_order" },
                { data: "start_date" },
                { data: "end_date" },
                { data: "status" },
                { data: "action", orderable: false, searchable: false },
            ],
            order: [[1, "desc"]],
            drawCallback: function (settings) {
                $("#selectAllWorkOrder").prop("checked", false);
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

        window.workOrderTable = workOrderTable;
    }

    // Select All / Row checkbox handling
    $(document).on("change", "#selectAllWorkOrder", function () {
        var checked = $(this).prop("checked");
        $(".row-checkbox").prop("checked", checked);
    });

    $(document).on("change", ".row-checkbox", function () {
        var total = $(".row-checkbox").length;
        var checked = $(".row-checkbox:checked").length;
        $("#selectAllWorkOrder").prop("checked", total === checked);
    });

    // Custom Search input handling
    $(document).on("input", "#customSearchInput", function () {
        var val = $(this).val();
        $("#customSearchClear").css("visibility", val ? "visible" : "hidden");
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
            if (workOrderTable) workOrderTable.search(val).draw();
        }, 300);
    });

    $(document).on("click", "#customSearchClear", function () {
        $("#customSearchInput").val("");
        $("#customSearchClear").css("visibility", "hidden");
        if (workOrderTable) workOrderTable.search("").draw();
        $("#customSearchInput").focus();
    });

    // Edit and Delete actions
    $(document).on("click", ".edit-work-order", function (e) {
        e.preventDefault();
        var id = $(this).data("id");
        // Fetch data via AJAX
        $.get("/work-order-management/" + id + "/edit", function (data) {
            if (data.workOrder) {
                editWorkOrder(
                    data.workOrder.id,
                    data.workOrder.company_id,
                    data.workOrder.work_order,
                    data.workOrder.start_date,
                    data.workOrder.end_date,
                    data.workOrder.status
                );
            }
        });
    });

    $(document).on("click", ".delete-work-order", function (e) {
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
                    url: "/work-order-management/" + id,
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
                            if (window.workOrderTable)
                                window.workOrderTable.ajax.reload(null, false);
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
