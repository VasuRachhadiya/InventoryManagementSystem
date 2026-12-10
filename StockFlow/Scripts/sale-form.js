(function ($) {
    "use strict";

    var catalog = window.stockFlowCatalog || [];
    var productMap = {};
    for (var i = 0; i < catalog.length; i++) {
        productMap[String(catalog[i].ProductId)] = catalog[i];
    }

    function formatCurrency(amount) {
        return "$" + Number(amount || 0).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    function buildProductOptions(selectedId) {
        var html = '<option value="">-- Select Product --</option>';
        for (var i = 0; i < catalog.length; i++) {
            var p = catalog[i];
            var selected = String(p.ProductId) === String(selectedId) ? ' selected="selected"' : '';
            var stockLabel = p.StockQuantity <= 0 ? ' [OUT OF STOCK]' : ' (Stock: ' + p.StockQuantity + ')';
            html += '<option value="' + p.ProductId + '"' + selected + '>' +
                $('<div>').text(p.ProductName + ' [' + p.SKU + '] - ' + formatCurrency(p.UnitPrice) + stockLabel).html() +
                '</option>';
        }
        return html;
    }

    function reindexRows() {
        $("#saleItemsBody tr.sale-item-row").each(function (idx) {
            $(this).find(".js-product-select").attr("name", "Items[" + idx + "].ProductId");
            $(this).find(".js-qty-input").attr("name", "Items[" + idx + "].Quantity");
        });
    }

    function recalculateTotals() {
        var subTotal = 0;
        var requestedByProduct = {};

        // First pass: accumulate requested quantity per product across all rows (handles duplicate rows)
        $("#saleItemsBody tr.sale-item-row").each(function () {
            var pid = $(this).find(".js-product-select").val();
            var qty = parseInt($(this).find(".js-qty-input").val(), 10);
            if (pid && !isNaN(qty) && qty > 0) {
                requestedByProduct[pid] = (requestedByProduct[pid] || 0) + qty;
            }
        });

        var hasStockIssue = false;

        $("#saleItemsBody tr.sale-item-row").each(function () {
            var $row = $(this);
            var pid = $row.find(".js-product-select").val();
            var qtyRaw = parseInt($row.find(".js-qty-input").val(), 10);
            var qty = isNaN(qtyRaw) ? 0 : qtyRaw;

            var product = productMap[pid];
            var unitPrice = product ? Number(product.UnitPrice) : 0;
            var available = product ? Number(product.StockQuantity) : 0;
            var lineTotal = (qty > 0 && product) ? (qty * unitPrice) : 0;

            $row.find(".js-unit-price-display").val(product ? unitPrice.toFixed(2) : "0.00");
            $row.find(".js-line-total-display").text(formatCurrency(lineTotal));

            var $stockBadge = $row.find(".js-stock-info");
            var $warning = $row.find(".js-row-warning");
            $warning.text("").addClass("d-none");

            if (!product) {
                $stockBadge.html('<span class="text-muted small">Select product</span>');
            } else {
                var totalRequested = requestedByProduct[pid] || 0;
                if (available <= 0) {
                    $stockBadge.html('<span class="badge bg-danger">0 left</span>');
                    $warning.text("Out of stock").removeClass("d-none");
                    hasStockIssue = true;
                } else if (qty <= 0) {
                    $stockBadge.html('<span class="badge bg-secondary">' + available + ' available</span>');
                    $warning.text("Quantity must be at least 1").removeClass("d-none");
                    hasStockIssue = true;
                } else if (totalRequested > available) {
                    $stockBadge.html('<span class="badge bg-danger">' + available + ' available</span>');
                    $warning.text("Total qty (" + totalRequested + ") exceeds stock (" + available + ")").removeClass("d-none");
                    hasStockIssue = true;
                } else if (available <= product.ReorderLevel) {
                    $stockBadge.html('<span class="badge bg-warning text-dark">' + available + ' left (Low)</span>');
                } else {
                    $stockBadge.html('<span class="badge bg-success-subtle text-success">' + available + ' available</span>');
                }
            }

            subTotal += lineTotal;
        });

        var discount = parseFloat($("#Discount").val());
        if (isNaN(discount) || discount < 0) discount = 0;

        var tax = parseFloat($("#Tax").val());
        if (isNaN(tax) || tax < 0) tax = 0;

        var grandTotal = subTotal - discount + tax;

        $("#summarySubTotal").text(formatCurrency(subTotal));
        $("#summaryDiscount").text("-" + formatCurrency(discount));
        $("#summaryTax").text("+" + formatCurrency(tax));
        $("#summaryGrandTotal").text(formatCurrency(grandTotal));

        if (discount > subTotal && subTotal > 0) {
            $("#discountWarning").text("Discount cannot exceed subtotal (" + formatCurrency(subTotal) + ").").removeClass("d-none");
        } else {
            $("#discountWarning").text("").addClass("d-none");
        }

        $("#clientStockBanner").toggleClass("d-none", !hasStockIssue);
    }

    function createRowHtml(selectedProductId, qtyValue) {
        var qty = qtyValue || 1;
        return [
            '<tr class="sale-item-row">',
            '  <td>',
            '    <select class="form-select js-product-select" required>',
                   buildProductOptions(selectedProductId),
            '    </select>',
            '    <div class="text-danger small mt-1 js-row-warning d-none"></div>',
            '  </td>',
            '  <td class="text-center js-stock-info"><span class="text-muted small">Select product</span></td>',
            '  <td>',
            '    <input type="number" class="form-control js-qty-input text-end" min="1" step="1" value="' + qty + '" required />',
            '  </td>',
            '  <td>',
            '    <div class="input-group">',
            '      <span class="input-group-text">$</span>',
            '      <input type="text" class="form-control text-end bg-light js-unit-price-display" value="0.00" readonly tabindex="-1" />',
            '    </div>',
            '  </td>',
            '  <td class="text-end fw-bold js-line-total-display">$0.00</td>',
            '  <td class="text-end">',
            '    <button type="button" class="btn btn-sm btn-outline-danger js-remove-row" title="Remove Item">',
            '      <i class="bi bi-trash"></i>',
            '    </button>',
            '  </td>',
            '</tr>'
        ].join("");
    }

    $(function () {
        $("#btnAddRow").on("click", function () {
            $("#saleItemsBody").append(createRowHtml("", 1));
            reindexRows();
            recalculateTotals();
        });

        $("#saleItemsBody").on("click", ".js-remove-row", function () {
            if ($("#saleItemsBody tr.sale-item-row").length <= 1) {
                alert("A sale must contain at least one product line.");
                return;
            }
            $(this).closest("tr.sale-item-row").remove();
            reindexRows();
            recalculateTotals();
        });

        $("#saleItemsBody").on("change input", ".js-product-select, .js-qty-input", function () {
            recalculateTotals();
        });

        $("#Discount, #Tax").on("input change", function () {
            recalculateTotals();
        });

        $("#btnAutoTax8").on("click", function () {
            var subText = $("#summarySubTotal").text().replace(/[$,]/g, "");
            var subVal = parseFloat(subText) || 0;
            var discVal = parseFloat($("#Discount").val()) || 0;
            var taxable = Math.max(0, subVal - discVal);
            $("#Tax").val((taxable * 0.08).toFixed(2));
            recalculateTotals();
        });

        reindexRows();
        recalculateTotals();
    });
})(jQuery);
