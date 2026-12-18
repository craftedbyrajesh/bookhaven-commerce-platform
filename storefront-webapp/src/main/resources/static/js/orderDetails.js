document.addEventListener('alpine:init', () => {
    Alpine.data('orderDetailsData', (orderNumber) => ({
        orderNumber: orderNumber,
        orderDetails: {
            items: [],
            customer: {},
            deliveryAddress: {}
        },
        init() {
            updateCartItemCount();
            this.getOrderDetails(this.orderNumber)
        },
        getOrderDetails(orderNumber) {
            $.getJSON("/api/orders/"+ orderNumber, (data) => {
                //console.log("Get Order Resp:", data)
                this.orderDetails = data
            });
        }
    }))
});
