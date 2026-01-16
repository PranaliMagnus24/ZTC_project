function editWorkRecord(
    id,
    company_id,
    work_order_id,
    vehicle_id,
    model,
    date,
    division,
    start_date,
    end_date,
    work_place,
    suction_details,
    jetting_details,
    work_time,
    work_done,
    sign_one,
    sign_two,
    name_one,
    name_two,
    phone_one,
    phone_two
) {
    document.getElementById("edit_company_id").value = company_id;
    document.getElementById("edit_work_order_id").value = work_order_id;
    document.getElementById("edit_vehicle_id").value = vehicle_id;
    document.getElementById("edit_model").value = model;
    document.getElementById("edit_date").value = date;
    document.getElementById("edit_division").value = division;
    document.getElementById("edit_start_date").value = start_date;
    document.getElementById("edit_end_date").value = end_date;
    document.getElementById("edit_suction_details").value = suction_details;
    document.getElementById("edit_jetting_details").value = jetting_details;
    document.getElementById("edit_work_time").value = work_time;
    document.getElementById("edit_work_done").value = work_done;
    document.getElementById("edit_sign_one").value = sign_one;
    document.getElementById("edit_sign_two").value = sign_two;
    document.getElementById("edit_name_one").value = name_one;
    document.getElementById("edit_name_two").value = name_two;
    document.getElementById("edit_phone_one").value = phone_one;
    document.getElementById("edit_phone_two").value = phone_two;

    // Load work orders for the selected company and select the current work order
    loadWorkOrdersForEdit(company_id, work_order_id);

    // Handle work places
    var workPlaces = work_place
        ? Array.isArray(work_place)
            ? work_place
            : [work_place]
        : [];
    var container = document.getElementById("editWorkPlacesContainer");
    container.innerHTML = "";
    workPlaces.forEach(function (place) {
        var div = document.createElement("div");
        div.className = "input-group mb-2";
        div.innerHTML =
            '<input type="text" class="form-control" name="work_places[]" value="' +
            place +
            '" placeholder="कामाची जागा ऍड करा"><button type="button" class="btn btn-danger removeWorkPlace">काढा</button>';
        container.appendChild(div);
    });

    document.getElementById("editWorkRecordForm").action = "/dashboard/" + id;
    new bootstrap.Modal(document.getElementById("editWorkRecordModal")).show();
}

function confirmDelete(id) {
    Swal.fire({
        title: "आपण खात्री आहात का?",
        text: "हा वर्क रेकॉर्ड हटवला जाईल!",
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

    // Add work place
    $("#addWorkPlace").click(function () {
        $("#workPlacesContainer").append(`
        <div class="input-group mb-2">
            <input type="text" class="form-control" name="work_places[]" placeholder="कामाची जागा ऍड करा">
            <button type="button" class="btn btn-danger removeWorkPlace">काढा</button>
        </div>
    `);
    });

    // Remove work place
    $(document).on("click", ".removeWorkPlace", function () {
        $(this).closest(".input-group").remove();
    });

    // Edit add work place
    $("#editAddWorkPlace").click(function () {
        $("#editWorkPlacesContainer").append(`
        <div class="input-group mb-2">
            <input type="text" class="form-control" name="work_places[]" placeholder="कामाची जागा ऍड करा">
            <button type="button" class="btn btn-danger removeWorkPlace">काढा</button>
        </div>
    `);
    });

    // DataTable init
    var workRecordTable = null;
    var searchDebounceTimer = null;
    if ($(".workRecordList").length) {
        if ($.fn.DataTable.isDataTable(".workRecordList"))
            $(".workRecordList").DataTable().clear().destroy();
        workRecordTable = $(".workRecordList").DataTable({
            serverSide: true,
            processing: true,
            responsive: true,
            ajax: {
                url: window.location.href,
                type: "GET",
                data: function (d) {
                    d.company_id = $("#filter_company_id").val();
                    d.work_order_id = $("#filter_work_order_id").val();
                    d.vehicle_id = $("#filter_vehicle_id").val();
                    d.date_from = $("#filter_date_from").val();
                    d.date_to = $("#filter_date_to").val();
                    d.division = $("#filter_division").val();
                    d.model = $("#filter_model").val();
                },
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
                            workRecordTable.search("").draw();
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
                                "Please select at least one work record to delete",
                                "warning"
                            );
                            return;
                        }
                        Swal.fire({
                            title: "Confirm delete",
                            text:
                                "Delete " +
                                ids.length +
                                " selected work record(s)?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonText: "Yes, delete",
                            cancelButtonText: "Cancel",
                        }).then(function (result) {
                            if (result.isConfirmed) {
                                $.ajax({
                                    url: "/dashboard/bulk-delete",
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
                                                    "Work records deleted",
                                                "success"
                                            );
                                            workRecordTable.ajax.reload(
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
                                            "Failed to delete work records",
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
                { data: "work_order_name" },
                { data: "vehicle_name" },
                { data: "model" },
                { data: "date" },
                { data: "division" },
                { data: "start_date" },
                { data: "end_date" },
                { data: "work_place" },
                { data: "work_time" },
                { data: "action", orderable: false, searchable: false },
            ],
            order: [[1, "desc"]],
            drawCallback: function (settings) {
                $("#selectAllWorkRecord").prop("checked", false);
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

        window.workRecordTable = workRecordTable;
    }

    // Select All / Row checkbox handling
    $(document).on("change", "#selectAllWorkRecord", function () {
        var checked = $(this).prop("checked");
        $(".row-checkbox").prop("checked", checked);
    });

    $(document).on("change", ".row-checkbox", function () {
        var total = $(".row-checkbox").length;
        var checked = $(".row-checkbox:checked").length;
        $("#selectAllWorkRecord").prop("checked", total === checked);
    });

    // Custom Search input handling
    $(document).on("input", "#customSearchInput", function () {
        var val = $(this).val();
        $("#customSearchClear").css("visibility", val ? "visible" : "hidden");
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
            if (workRecordTable) workRecordTable.search(val).draw();
        }, 300);
    });

    $(document).on("click", "#customSearchClear", function () {
        $("#customSearchInput").val("");
        $("#customSearchClear").css("visibility", "hidden");
        if (workRecordTable) workRecordTable.search("").draw();
        $("#customSearchInput").focus();
    });

    // Filter modal handling
    $(document).on("click", "#applyFilter", function () {
        $("#filterModal").modal("hide");
        if (workRecordTable) workRecordTable.ajax.reload();
    });

    $(document).on("click", "#clearFilter", function () {
        $("#filter_company_id").val("");
        $("#filter_work_order_id").val("");
        $("#filter_vehicle_id").val("");
        $("#filter_date_from").val("");
        $("#filter_date_to").val("");
        $("#filter_division").val("");
        $("#filter_model").val("");
        $("#filterModal").modal("hide");
        if (workRecordTable) workRecordTable.ajax.reload();
    });

    // Filter company change -> load Work Orders
    $(document).on("change", "#filter_company_id", function () {
        let companyId = $(this).val();

        $("#filter_work_order_id").html(
            '<option value="">लोड होत आहे...</option>'
        );

        if (companyId) {
            $.ajax({
                url: "/get-work-orders-by-company/" + companyId,
                type: "GET",
                success: function (data) {
                    let options = '<option value="">सर्व वर्क ऑर्डर</option>';
                    $.each(data, function (key, workOrder) {
                        options +=
                            '<option value="' +
                            workOrder.id +
                            '">' +
                            workOrder.work_order +
                            "</option>";
                    });
                    $("#filter_work_order_id").html(options);
                },
            });
        } else {
            $("#filter_work_order_id").html(
                '<option value="">सर्व वर्क ऑर्डर</option>'
            );
        }
    });

    // Edit and Delete actions
    $(document).on("click", ".edit-work-record", function (e) {
        e.preventDefault();
        var id = $(this).data("id");
        // Fetch data via AJAX
        $.get("/dashboard/" + id + "/edit", function (data) {
            if (data.workRecord) {
                editWorkRecord(
                    data.workRecord.id,
                    data.workRecord.company_id,
                    data.workRecord.work_order_id,
                    data.workRecord.vehicle_id,
                    data.workRecord.model,
                    data.workRecord.date,
                    data.workRecord.division,
                    data.workRecord.start_date,
                    data.workRecord.end_date,
                    data.workRecord.work_place,
                    data.workRecord.suction_details,
                    data.workRecord.jetting_details,
                    data.workRecord.work_time,
                    data.workRecord.work_done,
                    data.workRecord.sign_one,
                    data.workRecord.sign_two,
                    data.workRecord.name_one,
                    data.workRecord.name_two,
                    data.workRecord.phone_one,
                    data.workRecord.phone_two
                );
            }
        });
    });

    $(document).on("submit", "#editWorkRecordForm", function (e) {
        e.preventDefault();
        var form = $(this);
        var formData = new FormData(this);
        formData.append("_method", "PUT");
        $.ajax({
            url: form.attr("action"),
            type: "POST",
            data: formData,
            processData: false,
            contentType: false,
            success: function (response) {
                $("#editWorkRecordModal").modal("hide");
                if (window.workRecordTable)
                    window.workRecordTable.ajax.reload(null, false);
                showAlert(
                    "Success",
                    "Work record updated successfully",
                    "success"
                );
            },
            error: function (xhr) {
                if (xhr.status == 422) {
                    var errors = xhr.responseJSON.errors;
                    form.find(".is-invalid").removeClass("is-invalid");
                    form.find(".invalid-feedback").remove();
                    $.each(errors, function (key, messages) {
                        var input = form.find('[name="' + key + '"]');
                        input.addClass("is-invalid");
                        input.after(
                            '<div class="invalid-feedback">' +
                                messages[0] +
                                "</div>"
                        );
                    });
                } else {
                    showAlert("Error", "An error occurred", "error");
                }
            },
        });
    });

    $(document).on("click", ".delete-work-record", function (e) {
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
                    url: "/dashboard/" + id,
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
                            if (window.workRecordTable)
                                window.workRecordTable.ajax.reload(null, false);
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
// Company change -> load Work Orders
$(document).on("change", "#company_id", function () {
    let companyId = $(this).val();

    $("#work_order_id").html('<option value="">लोड होत आहे...</option>');

    if (companyId) {
        $.ajax({
            url: "/get-work-orders-by-company/" + companyId,
            type: "GET",
            success: function (data) {
                let options = '<option value="">कामाचा आदेश निवडा</option>';
                $.each(data, function (key, workOrder) {
                    options +=
                        '<option value="' +
                        workOrder.id +
                        '">' +
                        workOrder.work_order +
                        "</option>";
                });
                $("#work_order_id").html(options);
            },
        });
    } else {
        $("#work_order_id").html('<option value="">कामाचा आदेश निवडा</option>');
    }
});
$(document).on("change", "#edit_company_id", function () {
    let companyId = $(this).val();

    $("#edit_work_order_id").html('<option value="">लोड होत आहे...</option>');

    if (companyId) {
        $.ajax({
            url: "/get-work-orders-by-company/" + companyId,
            type: "GET",
            success: function (data) {
                let options = '<option value="">कामाचा आदेश निवडा</option>';
                $.each(data, function (key, workOrder) {
                    options +=
                        '<option value="' +
                        workOrder.id +
                        '">' +
                        workOrder.work_order +
                        "</option>";
                });
                $("#edit_work_order_id").html(options);
            },
        });
    }
});
// Initial load work orders for edit modal
function loadWorkOrdersForEdit(companyId, selectedWorkOrderId) {
    if (companyId) {
        $.get("/get-work-orders-by-company/" + companyId, function (data) {
            let options = '<option value="">कामाचा आदेश निवडा</option>';
            $.each(data, function (key, workOrder) {
                options +=
                    '<option value="' +
                    workOrder.id +
                    '"' +
                    (workOrder.id == selectedWorkOrderId ? " selected" : "") +
                    ">" +
                    workOrder.work_order +
                    "</option>";
            });
            $("#edit_work_order_id").html(options);
        });
    } else {
        $("#edit_work_order_id").html(
            '<option value="">कामाचा आदेश निवडा</option>'
        );
    }
}
