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

   const order = await res.json();
   console.log(order);  
//    console.log("eventListener");
});