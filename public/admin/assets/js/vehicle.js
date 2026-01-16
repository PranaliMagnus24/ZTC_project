function editVehicle(id, name, type, status) {
    document.getElementById("edit_vehicle_name").value = name;
    document.getElementById("edit_vehicle_type").value = type;
    document.getElementById("edit_status").value = status;
    document.getElementById("editVehicleForm").action =
        "/vehicle-management/" + id;
    new bootstrap.Modal(document.getElementById("editVehicleModal")).show();
}

function confirmDelete(id) {
    Swal.fire({
        title: "आपण खात्री आहात का?",
        text: "हे वाहन हटवले जाईल!",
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
    var vehicleTable = null;
    var searchDebounceTimer = null;
    if ($(".vehicleList").length) {
        if ($.fn.DataTable.isDataTable(".vehicleList"))
            $(".vehicleList").DataTable().clear().destroy();
        vehicleTable = $(".vehicleList").DataTable({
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
                            vehicleTable.search("").draw();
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
                                "Please select at least one vehicle to delete",
                                "warning"
                            );
                            return;
                        }
                        Swal.fire({
                            title: "Confirm delete",
                            text:
                                "Delete " +
                                ids.length +
                                " selected vehicle(s)?",
                            icon: "warning",
                            showCancelButton: true,
                            confirmButtonText: "Yes, delete",
                            cancelButtonText: "Cancel",
                        }).then(function (result) {
                            if (result.isConfirmed) {
                                $.ajax({
                                    url: "/vehicle-management/bulk-delete",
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
                                                    "Vehicles deleted",
                                                "success"
                                            );
                                            vehicleTable.ajax.reload(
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
                                            "Failed to delete vehicles",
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
                { data: "vehicle_name" },
                { data: "vehicle_type" },
                { data: "status" },
                { data: "action", orderable: false, searchable: false },
            ],
            order: [[1, "desc"]],
            drawCallback: function (settings) {
                $("#selectAllVehicle").prop("checked", false);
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

        window.vehicleTable = vehicleTable;
    }

    // Select All / Row checkbox handling
    $(document).on("change", "#selectAllVehicle", function () {
        var checked = $(this).prop("checked");
        $(".row-checkbox").prop("checked", checked);
    });

    $(document).on("change", ".row-checkbox", function () {
        var total = $(".row-checkbox").length;
        var checked = $(".row-checkbox:checked").length;
        $("#selectAllVehicle").prop("checked", total === checked);
    });

    // Custom Search input handling
    $(document).on("input", "#customSearchInput", function () {
        var val = $(this).val();
        $("#customSearchClear").css("visibility", val ? "visible" : "hidden");
        if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(function () {
            if (vehicleTable) vehicleTable.search(val).draw();
        }, 300);
    });

    $(document).on("click", "#customSearchClear", function () {
        $("#customSearchInput").val("");
        $("#customSearchClear").css("visibility", "hidden");
        if (vehicleTable) vehicleTable.search("").draw();
        $("#customSearchInput").focus();
    });

    // Edit and Delete actions
    $(document).on("click", ".edit-vehicle", function (e) {
        e.preventDefault();
        var id = $(this).data("id");
        // Fetch data via AJAX
        $.get("/vehicle-management/" + id + "/edit", function (data) {
            if (data.vehicle) {
                editVehicle(
                    data.vehicle.id,
                    data.vehicle.vehicle_name,
                    data.vehicle.vehicle_type,
                    data.vehicle.status
                );
            }
        });
    });

    $(document).on("click", ".delete-vehicle", function (e) {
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
                    url: "/vehicle-management/" + id,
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
                            if (window.vehicleTable)
                                window.vehicleTable.ajax.reload(null, false);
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
