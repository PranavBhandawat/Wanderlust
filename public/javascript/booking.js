const payBtn = document.getElementById("rzp-button");

payBtn.addEventListener("click", async () => {
  const nights = payBtn.dataset.nights;          
  const listingId = payBtn.dataset.listingId; 
  const checkin = payBtn.dataset.checkin;     
  const checkout = payBtn.dataset.checkout;
  
//   console.log("eventListener");

  const res = await fetch(`/listings/${listingId}/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nights, checkin, checkout }),
   });

  const data = await res.json();
  console.log(data);
  const order = data.order;    
  const key = data.key;

  console.log(`data.order._id: ${data.order._id}`);

  const options = {
    key: key,                  
    amount: order.amount,      
    currency: order.currency,  
    name: "Wanderlust",
    description: "Booking Payment",
    order_id: order.id,        
    handler: async function (response) {
      const verifyRes = await fetch(`/listings/${listingId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_order_id: response.razorpay_order_id,
          razorpay_signature: response.razorpay_signature,
        }),
      });
      const data = await verifyRes.json();
      window.location.href = data.redirect;   
    },
    theme: { color: "#fe424d" },   
  };

  const rzp = new Razorpay(options);

  rzp.on('payment.failed', function (response) {
    console.log(response.error);
    const message = response.error.description;
    const orderId = response.error.metadata.order_id;
    window.location.href =
      `/listings/${listingId}/paymentFailed` +
      `?error=${encodeURIComponent(message)}` +
      `&orderId=${orderId}` +
      `&checkin=${checkin}&checkout=${checkout}`;
  });

  rzp.open();
//    console.log("eventListener");
});