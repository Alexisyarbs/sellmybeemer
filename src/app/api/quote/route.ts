import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { p } from 'framer-motion/client';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const resend = new Resend(process.env.RESEND_API_KEY);

async function getVehicleInfo(vin: string) {
  try {
    const res = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`);
    const data = await res.json();
    const vehicle = data.Results[0];

    // Return a clean string like "2018 BMW 3 Series"
    return {
      year: vehicle.ModelYear,
      make: vehicle.Make,
      model: vehicle.Model,
      fullTitle: `${vehicle.ModelYear} ${vehicle.Make} ${vehicle.Model}`
    };
  } catch (err) {
    console.error("VIN Decoder Error:", err);
    return { year: '', make: '', model: '', fullTitle: 'Unknown Vehicle' };
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      vin, mileage, ownership, titleStatus, 
      driveStatus, hasKey, workingBattery,
      exteriorDamage, panelsAttached, glassDamage,
      catalyticConverter, airbagsDeployed, interiorDamage, floodFire,
      tiresAttached, name, email, phone , notes, exteriorDamageDetails, glassDamageDetails, panelsAttachedDetails, interiorDamageDetails, airbagsDeployedDetails
    } = body;

    const zip = body.zipCode; // or body.zip
    let cityName = "California";

    try {
      const zipResponse = await fetch(`https://api.zippopotam.us/us/${zip}`);
      if (zipResponse.ok) {
        const zipData = await zipResponse.json();
        cityName = `${zipData.places[0]['place name']}`;
      }
    } catch (e) {
      console.log("Zip lookup failed, defaulting to California");
    }

    const vehicleInfo = await getVehicleInfo(vin);

    // 1. HARD STOPS (Business Rules)
    if (ownership === 'lease' || ownership === 'loan') {
      return NextResponse.json({ error: "We currently only purchase vehicles owned outright. Please contact us for specialized assistance with liens." }, { status: 400 });
    }
    if (floodFire === 'Yes') {
      return NextResponse.json({ error: "Vehicles with flood or fire history do not meet our purchase criteria." }, { status: 400 });
    }

    // 2. GET MARKET BASELINE
    const cleanMileage = mileage.toString().replace(/,/g, '');
    const apiKey = process.env.MARKETCHECK_API_KEY;
    const marketUrl = `https://api.marketcheck.com/v2/predict/car/us/marketcheck_price?api_key=${apiKey}&vin=${vin}&miles=${cleanMileage}&dealer_type=independent&zip=90210`;
    
    const marketRes = await fetch(marketUrl);
    const marketData = await marketRes.json();

    const rawPrice = marketData.marketcheck_price; 

if (!rawPrice) {
  console.log("⚠️ API returned no marketcheck_price. Full response:", marketData);
  return NextResponse.json({ error: "Market data unavailable for this VIN" }, { status: 404 });
}

// Now use rawPrice for your math
const baseline = rawPrice;

    // 3. APPLY PERCENTAGE DEDUCTIONS (Title Status)
    let multiplier = 0.52; // Default for Clean Title
    if (titleStatus === 'Salvage / Rebuilt Title') multiplier = 0.35;
    if (titleStatus === 'I do not have the title') multiplier = 0.10;

    let offer = baseline * multiplier;

    // 4. APPLY FLAT DEDUCTIONS (Condition)
    
    // Mechanical
    if (driveStatus === 'starts_not_drive') offer -= 1000;
    if (driveStatus === 'no_start') offer -= 1000;
    if (driveStatus === 'dead') offer -= 1500;
    
    // Keys & Battery
    if (hasKey === 'No') offer -= 500;
    if (workingBattery === 'No') offer -= 100;
    
    // Exterior & Body
    if (exteriorDamage === 'Yes') offer -= 1000;
    if (panelsAttached === 'No' || glassDamage === 'Yes') offer -= 200;
    
    // Components & Safety
    if (catalyticConverter === 'No') offer -= 500;
    if (airbagsDeployed === 'No') offer -= 500;
    if (interiorDamage === 'Yes') offer -= 500;
    if (tiresAttached === 'No') offer -= 100;

    // 5. FLOOR PRICE (Safety Net)
    // Ensure the offer never goes below a "Scrap Value" (e.g., $300)
    const finalOffer = Math.max(Math.floor(offer), 300);

    // 6. SAVE COMPLETE LEAD TO SUPABASE
    const { error: dbError } = await supabase
    .from('leads')
    .insert([{ 
        name: body.name, 
        email: body.email, 
        phone: body.phone, 
        vin: body.vin, 
        mileage: parseInt(body.mileage), 
        offer_amount: finalOffer,
        notes: body.notes,
        zip_code: body.zipCode,
        has_key: body.hasKey,
        ownership: body.ownership,
        drive_status: body.driveStatus,
        title_status: body.titleStatus,
        glass_damage: body.glassDamage,
        flood_fire: body.floodFire,
        city: cityName,
        tires_attached: body.tiresAttached,
        exterior_damage: body.exteriorDamage,
        interior_damage: body.interiorDamage,
        panels_attached: body.panelsAttached,
        working_battery: body.workingBattery, 
        airbags_deployed: body.airbagsDeployed,
        catalytic_converter: body.catalyticConverter,
        exterior_damage_details: body.exteriorDamageDetails,
        glass_damage_details: body.glassDamageDetails,
        panels_attached_details: body.panelsAttachedDetails,
        interior_damage_details: body.interiorDamageDetails,
        airbags_deployed_details: body.airbagsDeployedDetails,
        vehicle: vehicleInfo.fullTitle,

        // Keep this for now as a backup if you want
        details: body 
    }]);

    if (dbError) console.error("Supabase Error:", dbError.message);

    // 4. SEND EMAIL NOTIFICATION
    try {
      await resend.emails.send({
        from: 'leads@sellmybeemer.com', 
        to: 'yarberco.leads@gmail.com', 
        subject: `🚗 New Lead: ${vehicleInfo.fullTitle} - ${name}`,
        html: `
          <div style="font-family: sans-serif; color: #333; max-width: 600px; border: 1px solid #eee; padding: 20px;">
            <h2 style="color: #2563eb; margin-top: 0;">New Lead for ${vehicleInfo.fullTitle}</h2>
            <p>A new offer was generated on your website.</p>
            
            <div style="background: #f8fafc; padding: 15px; border-radius: 8px;">
            <p><strong>Vehicle:</strong> ${vehicleInfo.year} ${vehicleInfo.make} ${vehicleInfo.model}</p>
            <p><strong>VIN:</strong> ${vin}</p>
            <p><strong>Offer Amount:</strong> <span style="color: green; font-weight: bold;">$${finalOffer}</span></p>
          </div>

          <h3>Customer Information</h3>
          <p><strong>Name:</strong> ${name}<br>
             <strong>Phone:</strong> ${body.phone}<br>
             <strong>Email:</strong> ${body.email}</p>

          <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
          
          <p><strong>Additional Notes:</strong><br>
          ${body.notes || "No notes provided."}</p>

            <table style="width: 100%; border-collapse: collapse;">
              <tr style="background: #f1f5f9;">
                <th style="text-align: left; padding: 10px; border: 1px solid #ddd;">Vehicle Info</th>
                <th style="text-align: left; padding: 10px; border: 1px solid #ddd;">Details</th>
              </tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Ownership</td><td style="padding: 10px; border: 1px solid #ddd;">${ownership}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Title</td><td style="padding: 10px; border: 1px solid #ddd;">${titleStatus}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Mileage</td><td style="padding: 10px; border: 1px solid #ddd;">${mileage}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Drive Status</td><td style="padding: 10px; border: 1px solid #ddd;">${driveStatus}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Exterior Damage</td><td style="padding: 10px; border: 1px solid #ddd;">${exteriorDamage}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Exterior Damage Details</td><td style="padding: 10px; border: 1px solid #ddd;">${exteriorDamageDetails}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Interior Damage</td><td style="padding: 10px; border: 1px solid #ddd;">${interiorDamage}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Interior Damage Details</td><td style="padding: 10px; border: 1px solid #ddd;">${interiorDamageDetails}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Panels Attached</td><td style="padding: 10px; border: 1px solid #ddd;">${panelsAttached}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Panels Attached Details</td><td style="padding: 10px; border: 1px solid #ddd;">${panelsAttachedDetails}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Glass Damage</td><td style="padding: 10px; border: 1px solid #ddd;">${glassDamage}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Glass Damage Details</td><td style="padding: 10px; border: 1px solid #ddd;">${glassDamageDetails}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Airbags Deployed</td><td style="padding: 10px; border: 1px solid #ddd;">${airbagsDeployed}</td></tr>
              <tr><td style="padding: 10px; border: 1px solid #ddd;">Airbags Deployed Details</td><td style="padding: 10px; border: 1px solid #ddd;">${airbagsDeployedDetails}</td></tr>
                <tr><td style="padding: 10px; border: 1px solid #ddd;">Catalytic Converter</td><td style="padding: 10px; border: 1px solid #ddd;">${catalyticConverter}</td></tr>
                <tr><td style="padding: 10px; border: 1px solid #ddd;">Wheels & Tires</td><td style="padding: 10px; border: 1px solid #ddd;">${tiresAttached}</td></tr>
                <tr><td style="padding: 10px; border: 1px solid #ddd;">Keys</td><td style="padding: 10px; border: 1px solid #ddd;">${hasKey}</td></tr>
                <tr><td style="padding: 10px; border: 1px solid #ddd;">Working Battery</td><td style="padding: 10px; border: 1px solid #ddd;">${workingBattery}</td></tr>
            </table>

            <div style="margin-top: 20px; padding: 15px; background: #ecfdf5; border: 1px solid #10b981; border-radius: 8px;">
              <h3 style="margin: 0; color: #065f46;">Generated Offer: $${finalOffer}</h3>
            </div>

            <div style="margin-top: 20px;">
              <strong>Notes:</strong>
              <p style="font-style: italic; color: #666;">${notes || "No notes provided."}</p>
            </div>
          </div>
        `
      });
    } catch (mailErr) {
      console.error("Email Error:", mailErr);
      // We don't block the response if the email fails
    }

    return NextResponse.json({ offer: finalOffer, vehicle: vehicleInfo  });

  } catch (err) {
    console.error("Server Error:", err);
    return NextResponse.json({ error: "Failed to calculate offer." }, { status: 500 });
  }
}

