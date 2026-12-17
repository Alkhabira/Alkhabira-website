/* SAI Business Marketplace — confidential buy / sell requests, anonymous listings, Sale Readiness.
   Requests are sent as Netlify Forms (business-sale, business-buy, listing-interest) and are never published automatically.
   Approved listings are edited by SAI in Pages CMS: content/listings.json */
(function(){
"use strict";
const root=document.getElementById("mk");if(!root)return;
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const lang=()=>{const l=(document.documentElement.lang||"en").slice(0,2);return D[l]?l:"en"};

/* ---------- option lists: key -> [en, ar, fr, nl, sv] ---------- */
const O={
sector:{restaurant:["Restaurant / Café","مطعم / مقهى","Restaurant / Café","Restaurant / Café","Restaurang / Kafé"],hospitality:["Hotel / Hospitality","فندق / ضيافة","Hôtel / Hôtellerie","Hotel / Horeca","Hotell / Hospitality"],retail:["Retail / Shop","تجزئة / متجر","Commerce de détail","Detailhandel / Winkel","Detaljhandel / Butik"],trading:["Trading","تجارة عامة","Négoce","Handel","Handel"],services:["Professional services","خدمات مهنية","Services professionnels","Professionele diensten","Professionella tjänster"],beauty:["Beauty / Wellness / Clinic","تجميل / عافية / عيادة","Beauté / Bien-être / Clinique","Schoonheid / Wellness / Kliniek","Skönhet / Hälsa / Klinik"],realestate:["Real estate","عقارات","Immobilier","Vastgoed","Fastigheter"],tech:["Technology / E-commerce","تكنولوجيا / تجارة إلكترونية","Technologie / E-commerce","Technologie / E-commerce","Teknik / E-handel"],industry:["Manufacturing / Industry","تصنيع / صناعة","Industrie / Fabrication","Productie / Industrie","Tillverkning / Industri"],logistics:["Logistics / Transport","لوجستيات / نقل","Logistique / Transport","Logistiek / Transport","Logistik / Transport"],aviation:["Aviation","طيران","Aviation","Luchtvaart","Flyg"],education:["Education / Training","تعليم / تدريب","Éducation / Formation","Onderwijs / Opleiding","Utbildning"],other:["Other","أخرى","Autre","Andere","Annat"]},
any_sector:["Any activity","أي نشاط","Toute activité","Elke activiteit","Vilken bransch som helst"],
emirate:{dubai:["Dubai","دبي","Dubaï","Dubai","Dubai"],abudhabi:["Abu Dhabi","أبوظبي","Abou Dhabi","Abu Dhabi","Abu Dhabi"],sharjah:["Sharjah","الشارقة","Charjah","Sharjah","Sharjah"],ajman:["Ajman","عجمان","Ajman","Ajman","Ajman"],rak:["Ras Al Khaimah","رأس الخيمة","Ras el Khaïmah","Ras Al Khaimah","Ras al-Khaimah"],fujairah:["Fujairah","الفجيرة","Fujaïrah","Fujairah","Fujairah"],uaq:["Umm Al Quwain","أم القيوين","Oumm al Qaïwaïn","Umm Al Quwain","Umm al-Quwain"],outside:["Outside the UAE","خارج الإمارات","Hors des Émirats","Buiten de VAE","Utanför Förenade Arabemiraten"]},
any_emirate:["Any emirate","أي إمارة","Tout émirat","Elk emiraat","Vilket emirat som helst"],
money:{r1:["Under AED 500K","أقل من 500 ألف درهم","Moins de 500 000 AED","Minder dan AED 500K","Under 500 000 AED"],r2:["AED 500K – 1M","من 500 ألف إلى مليون درهم","500 000 – 1 M AED","AED 500K – 1M","500 000 – 1 milj. AED"],r3:["AED 1M – 3M","من مليون إلى 3 ملايين درهم","1 – 3 M AED","AED 1M – 3M","1 – 3 milj. AED"],r4:["AED 3M – 10M","من 3 إلى 10 ملايين درهم","3 – 10 M AED","AED 3M – 10M","3 – 10 milj. AED"],r5:["Over AED 10M","أكثر من 10 ملايين درهم","Plus de 10 M AED","Meer dan AED 10M","Över 10 milj. AED"]},
profit:{loss:["Currently loss-making","يحقق خسارة حاليًا","Actuellement déficitaire","Momenteel verlieslatend","För närvarande förlustbringande"],be:["Around break-even","عند نقطة التعادل تقريبًا","Proche de l'équilibre","Rond break-even","Kring nollresultat"],p1:["Under AED 250K","أقل من 250 ألف درهم","Moins de 250 000 AED","Minder dan AED 250K","Under 250 000 AED"],p2:["AED 250K – 1M","من 250 ألف إلى مليون درهم","250 000 – 1 M AED","AED 250K – 1M","250 000 – 1 milj. AED"],p3:["AED 1M – 3M","من مليون إلى 3 ملايين درهم","1 – 3 M AED","AED 1M – 3M","1 – 3 milj. AED"],p4:["Over AED 3M","أكثر من 3 ملايين درهم","Plus de 3 M AED","Meer dan AED 3M","Över 3 milj. AED"]},
reason:{retire:["Retirement","التقاعد","Départ à la retraite","Pensioen","Pension"],newp:["Moving to a new project","الانتقال إلى مشروع جديد","Nouveau projet","Nieuw project","Nytt projekt"],partner:["Partner exit","خروج شريك","Sortie d'un associé","Uitstap van een vennoot","Delägare lämnar"],relocate:["Relocation","الانتقال من البلد","Déménagement","Verhuis","Flytt"],finance:["Financial reasons","أسباب مالية","Raisons financières","Financiële redenen","Ekonomiska skäl"],other:["Other","أخرى","Autre","Andere","Annat"]},
size:{small:["Small (one location)","صغيرة (موقع واحد)","Petite (un site)","Klein (één vestiging)","Liten (en enhet)"],multi:["Several branches","عدة فروع","Plusieurs établissements","Meerdere vestigingen","Flera enheter"],mid:["Established mid-size company","شركة متوسطة قائمة","PME établie","Gevestigde middelgrote onderneming","Etablerat medelstort företag"],large:["Large company","شركة كبيرة","Grande entreprise","Grote onderneming","Stort företag"]},
deal:{full:["Full acquisition","شراء كامل","Rachat complet","Volledige overname","Fullständigt förvärv"],partner:["Partnership / share purchase","شراكة / شراء حصة","Partenariat / rachat de parts","Partnerschap / aandelen","Partnerskap / andelsköp"],either:["Open to both","منفتح على الخيارين","Ouvert aux deux","Beide mogelijk","Öppen för båda"]},
when:{now:["Immediately","فورًا","Immédiatement","Onmiddellijk","Omgående"],m3:["Within 3 months","خلال 3 أشهر","Sous 3 mois","Binnen 3 maanden","Inom 3 månader"],m6:["Within 6 months","خلال 6 أشهر","Sous 6 mois","Binnen 6 maanden","Inom 6 månader"],explore:["Just exploring","أستكشف فقط","Simple exploration","Ik verken enkel","Undersöker bara"]},
role:{buyer:["A buyer / investor","مشترٍ / مستثمر","Un acheteur / investisseur","Een koper / investeerder","En köpare / investerare"],owner:["A business owner","صاحب شركة","Un propriétaire d'entreprise","Een bedrijfseigenaar","En företagsägare"],other:["Other","أخرى","Autre","Andere","Annat"]}
};
const LI={en:0,ar:1,fr:2,nl:3,sv:4};
const lab=(a)=>a[LI[lang()]]||a[0];
const optLabel=(list,k)=>k==="any"?lab(list==="sector"?O.any_sector:O.any_emirate):(O[list]&&O[list][k]?lab(O[list][k]):k||"");
const enLabel=(list,k)=>k==="any"?(list==="sector"?O.any_sector[0]:O.any_emirate[0]):(O[list]&&O[list][k]?O[list][k][0]:k||"");

/* ---------- interface text ---------- */
const D={
en:{sec_co:"About the business",sec_fin:"Figures and price",sec_look:"What you are looking for",sec_deal:"The deal",mk_eye:"Business Marketplace",mk_t:"Buy or sell a business, confidentially.",mk_s:"Submit your business or your search. Every request is reviewed by SAI, and only anonymous summaries are published.",sell:"I want to sell my business",buy:"I want to buy a business",
how_t:"How it works",st:[["Fill in a short form","Sellers describe the business; buyers describe what they are looking for."],["SAI reviews it","Every request comes to SAI first. Nothing is published automatically."],["Anonymous publication","Once approved, a summary appears on this page with no names or identifying details."],["We connect both sides","Interested parties contact SAI, and we introduce both sides only with their consent."]],
pol_t:"Our confidentiality policy",pol:["Every listing and request is reviewed and approved by SAI before it is published.","Business names, owner names and contact details are never published.","All contact between buyers and sellers takes place only through SAI.","Your information is used only to find the right match. It is never sold or shared without your consent."],
sr_eye:"Before you list",sr_t:"Sale Readiness: value and prepare your business before you sell",sr_s:"A business that is valued and in order sells faster, and at a better price.",sr:[["Valuation","We calculate the true value of the business from its profits, assets and market."],["Clean-up","We put the accounts in order, correct the numbers, close tax gaps and separate personal expenses from business expenses."],["Sale file","We prepare a professional summary of the business, ready for a buyer's questions."]],sr_cta:"Prepare my business for sale",
ls_eye:"Current opportunities",ls_t:"Businesses for sale and buyer requests",tab_sale:"Businesses for sale",tab_buy:"Buyer requests",empty_sale:"No businesses are listed at the moment. New opportunities appear here after review.",empty_buy:"No buyer requests are published at the moment.",interested:"I'm interested",ref:"Ref.",
k_founded:"Founded",k_rev:"Annual revenue",k_profit:"Net profit",k_emp:"Employees",k_price:"Asking price",price_na:"Price on request",k_budget:"Budget",k_size:"Size",k_deal:"Deal",k_when:"Timeline",wanted:"Looking for",
fm_eye:"Submit your request",fm_t:"Tell us what you need",tab_s:"Sell",tab_b:"Buy",
s_sector:"Business activity",s_emirate:"Emirate",s_year:"Year founded",s_rev:"Annual revenue (approx.)",s_profit:"Net profit (approx.)",s_emp:"Number of employees",s_price:"Asking price (AED)",s_needval:"I don't have a price yet: I need a valuation",s_reason:"Reason for selling",s_ready:"I want SAI to value and prepare my business before it is listed (Sale Readiness)",s_desc:"Short description",s_desc_h:"Please do not include the business name.",
b_sector:"Activity you are looking for",b_emirate:"Preferred emirate",b_budget:"Budget",b_size:"Business size",b_deal:"Type of deal",b_when:"When do you want to buy?",b_notes:"Specific requirements",b_pub:"Publish my request anonymously on this page after review",
c_t:"Your contact details (kept confidential)",c_name:"Full name",c_email:"Email",c_phone:"Phone / WhatsApp",c_consent:"I agree to SAI's confidentiality policy and to being contacted about this request.",opt:"optional",choose:"Select…",send:"Send to SAI",sending:"Sending…",req:"Please complete the highlighted fields.",err:"Something went wrong. Please try again, or contact us on WhatsApp.",ok_t:"Thank you. Your request has reached SAI.",ok_s:"We will review it and contact you within two working days. Nothing is published without your approval.",again:"Send another request",
in_t:"Express interest",in_s:"Your details go to SAI only. We will contact you and, where appropriate, introduce you to the other party.",in_role:"I am",in_msg:"Message",close:"Close"},
ar:{sec_co:"عن الشركة",sec_fin:"الأرقام والسعر",sec_look:"ما الذي تبحث عنه",sec_deal:"تفاصيل الصفقة",mk_eye:"سوق الأعمال",mk_t:"اعرض شركتك للبيع أو اشترِ شركة، بسرّية تامة.",mk_s:"أرسل بيانات شركتك أو طلبك. تراجع SAI كل طلب، ولا تُنشر إلا ملخصات بلا أسماء.",sell:"أريد بيع شركتي",buy:"أريد شراء شركة",
how_t:"كيف تتم العملية",st:[["تعبئة نموذج قصير","البائع يصف شركته، والمشتري يصف ما يبحث عنه."],["مراجعة SAI","يصل كل طلب إلى SAI أولًا، ولا يُنشر شيء تلقائيًا."],["نشر بدون أسماء","بعد الموافقة، يظهر ملخص على هذه الصفحة بلا أسماء ولا تفاصيل تكشف الهوية."],["نربط الطرفين","يتواصل المهتمون مع SAI، ولا نعرّف الطرفين على بعضهما إلا بموافقتهما."]],
pol_t:"سياسة السرّية",pol:["تراجع SAI كل عرض وطلب وتوافق عليه قبل نشره.","لا تُنشر أبدًا أسماء الشركات ولا أسماء الملّاك ولا بيانات التواصل.","يتم كل تواصل بين البائع والمشتري عن طريق SAI فقط.","تُستخدم معلوماتك فقط لإيجاد الطرف المناسب، ولا تُباع ولا تُشارك دون موافقتك."],
sr_eye:"قبل عرض شركتك",sr_t:"تجهيز الشركة للبيع: تقييم شركتك وتجهيزها قبل البيع",sr_s:"الشركة المقيّمة والمرتّبة تُباع أسرع وبسعر أفضل.",sr:[["التقييم","نحسب القيمة الحقيقية للشركة بناءً على أرباحها وأصولها وسوقها."],["الترتيب والتنظيف","نرتّب الحسابات، ونصحّح الأرقام، ونسدّ الثغرات الضريبية، ونفصل المصاريف الشخصية عن مصاريف الشركة."],["ملف البيع","نجهّز ملخصًا احترافيًا للشركة، جاهزًا لأسئلة المشتري."]],sr_cta:"جهّز شركتي للبيع",
ls_eye:"الفرص الحالية",ls_t:"شركات للبيع وطلبات شراء",tab_sale:"شركات للبيع",tab_buy:"طلبات شراء",empty_sale:"لا توجد شركات معروضة حاليًا. تظهر الفرص الجديدة هنا بعد مراجعتها.",empty_buy:"لا توجد طلبات شراء منشورة حاليًا.",interested:"أنا مهتم",ref:"المرجع",
k_founded:"سنة التأسيس",k_rev:"الإيرادات السنوية",k_profit:"صافي الربح",k_emp:"الموظفون",k_price:"السعر المطلوب",price_na:"السعر عند الطلب",k_budget:"الميزانية",k_size:"الحجم",k_deal:"نوع الصفقة",k_when:"التوقيت",wanted:"يبحث عن",
fm_eye:"أرسل طلبك",fm_t:"أخبرنا بما تحتاجه",tab_s:"بيع",tab_b:"شراء",
s_sector:"نشاط الشركة",s_emirate:"الإمارة",s_year:"سنة التأسيس",s_rev:"الإيرادات السنوية (تقريبًا)",s_profit:"صافي الربح (تقريبًا)",s_emp:"عدد الموظفين",s_price:"السعر المطلوب (درهم)",s_needval:"ليس لدي سعر بعد: أحتاج إلى تقييم",s_reason:"سبب البيع",s_ready:"أريد أن تقيّم SAI شركتي وتجهّزها قبل عرضها (تجهيز الشركة للبيع)",s_desc:"وصف مختصر",s_desc_h:"يرجى عدم ذكر اسم الشركة.",
b_sector:"النشاط الذي تبحث عنه",b_emirate:"الإمارة المفضّلة",b_budget:"الميزانية",b_size:"حجم الشركة",b_deal:"نوع الصفقة",b_when:"متى تريد الشراء؟",b_notes:"شروط خاصة",b_pub:"انشروا طلبي على هذه الصفحة بدون اسم بعد المراجعة",
c_t:"بيانات التواصل (تبقى سرّية)",c_name:"الاسم الكامل",c_email:"البريد الإلكتروني",c_phone:"الهاتف / واتساب",c_consent:"أوافق على سياسة السرّية لدى SAI وعلى التواصل معي بشأن هذا الطلب.",opt:"اختياري",choose:"اختر…",send:"أرسل إلى SAI",sending:"جارٍ الإرسال…",req:"يرجى تعبئة الحقول المحددة.",err:"حدث خطأ. حاول مرة أخرى، أو تواصل معنا عبر واتساب.",ok_t:"شكرًا لك. وصل طلبك إلى SAI.",ok_s:"سنراجعه ونتواصل معك خلال يومي عمل. لا يُنشر شيء دون موافقتك.",again:"إرسال طلب آخر",
in_t:"إبداء الاهتمام",in_s:"تصل بياناتك إلى SAI فقط. سنتواصل معك، وإن كان ذلك مناسبًا نعرّفك على الطرف الآخر.",in_role:"أنا",in_msg:"رسالة",close:"إغلاق"},
fr:{sec_co:"L'entreprise",sec_fin:"Chiffres et prix",sec_look:"Ce que vous recherchez",sec_deal:"La transaction",mk_eye:"Place de marché",mk_t:"Vendre ou acheter une entreprise, en toute confidentialité.",mk_s:"Présentez votre entreprise ou votre recherche. Chaque demande est examinée par SAI et seuls des résumés anonymes sont publiés.",sell:"Je veux vendre mon entreprise",buy:"Je veux acheter une entreprise",
how_t:"Comment ça marche",st:[["Un formulaire court","Le vendeur décrit l'entreprise ; l'acheteur décrit ce qu'il recherche."],["Examen par SAI","Chaque demande arrive d'abord chez SAI. Rien n'est publié automatiquement."],["Publication anonyme","Après validation, un résumé apparaît sur cette page, sans nom ni détail identifiant."],["Mise en relation","Les intéressés contactent SAI, et nous présentons les parties uniquement avec leur accord."]],
pol_t:"Notre politique de confidentialité",pol:["Chaque annonce et demande est examinée et validée par SAI avant publication.","Les noms d'entreprise, de propriétaires et les coordonnées ne sont jamais publiés.","Tout contact entre acheteurs et vendeurs passe uniquement par SAI.","Vos informations servent uniquement à trouver la bonne contrepartie. Elles ne sont jamais vendues ni partagées sans votre accord."],
sr_eye:"Avant de mettre en vente",sr_t:"Préparation à la cession : évaluer et préparer votre entreprise avant la vente",sr_s:"Une entreprise évaluée et en ordre se vend plus vite, et à un meilleur prix.",sr:[["Évaluation","Nous calculons la vraie valeur de l'entreprise à partir de ses bénéfices, de ses actifs et de son marché."],["Remise en ordre","Nous mettons les comptes en ordre, corrigeons les chiffres, comblons les lacunes fiscales et séparons dépenses personnelles et professionnelles."],["Dossier de cession","Nous préparons une présentation professionnelle de l'entreprise, prête pour les questions d'un acheteur."]],sr_cta:"Préparer mon entreprise à la vente",
ls_eye:"Opportunités actuelles",ls_t:"Entreprises à vendre et demandes d'acheteurs",tab_sale:"Entreprises à vendre",tab_buy:"Demandes d'acheteurs",empty_sale:"Aucune entreprise n'est proposée pour le moment. Les nouvelles opportunités apparaissent ici après examen.",empty_buy:"Aucune demande d'acheteur n'est publiée pour le moment.",interested:"Je suis intéressé",ref:"Réf.",
k_founded:"Création",k_rev:"Chiffre d'affaires annuel",k_profit:"Bénéfice net",k_emp:"Employés",k_price:"Prix demandé",price_na:"Prix sur demande",k_budget:"Budget",k_size:"Taille",k_deal:"Opération",k_when:"Délai",wanted:"Recherche",
fm_eye:"Envoyer votre demande",fm_t:"Dites-nous ce dont vous avez besoin",tab_s:"Vendre",tab_b:"Acheter",
s_sector:"Activité de l'entreprise",s_emirate:"Émirat",s_year:"Année de création",s_rev:"Chiffre d'affaires annuel (approx.)",s_profit:"Bénéfice net (approx.)",s_emp:"Nombre d'employés",s_price:"Prix demandé (AED)",s_needval:"Je n'ai pas encore de prix : j'ai besoin d'une évaluation",s_reason:"Raison de la vente",s_ready:"Je souhaite que SAI évalue et prépare mon entreprise avant sa mise en vente (préparation à la cession)",s_desc:"Brève description",s_desc_h:"Merci de ne pas indiquer le nom de l'entreprise.",
b_sector:"Activité recherchée",b_emirate:"Émirat souhaité",b_budget:"Budget",b_size:"Taille de l'entreprise",b_deal:"Type d'opération",b_when:"Quand souhaitez-vous acheter ?",b_notes:"Exigences particulières",b_pub:"Publier ma demande anonymement sur cette page après examen",
c_t:"Vos coordonnées (confidentielles)",c_name:"Nom complet",c_email:"E-mail",c_phone:"Téléphone / WhatsApp",c_consent:"J'accepte la politique de confidentialité de SAI et d'être contacté au sujet de cette demande.",opt:"facultatif",choose:"Choisir…",send:"Envoyer à SAI",sending:"Envoi…",req:"Merci de compléter les champs indiqués.",err:"Une erreur s'est produite. Réessayez, ou contactez-nous sur WhatsApp.",ok_t:"Merci. Votre demande est bien arrivée chez SAI.",ok_s:"Nous l'examinons et vous contactons sous deux jours ouvrables. Rien n'est publié sans votre accord.",again:"Envoyer une autre demande",
in_t:"Manifester votre intérêt",in_s:"Vos coordonnées sont transmises uniquement à SAI. Nous vous contacterons et, si cela convient, vous présenterons à l'autre partie.",in_role:"Je suis",in_msg:"Message",close:"Fermer"},
nl:{sec_co:"Over het bedrijf",sec_fin:"Cijfers en prijs",sec_look:"Wat u zoekt",sec_deal:"De transactie",mk_eye:"Bedrijvenmarkt",mk_t:"Koop of verkoop een onderneming, in alle vertrouwen.",mk_s:"Stel uw onderneming of uw zoekopdracht voor. SAI bekijkt elke aanvraag en publiceert enkel anonieme samenvattingen.",sell:"Ik wil mijn onderneming verkopen",buy:"Ik wil een onderneming kopen",
how_t:"Hoe het werkt",st:[["Een kort formulier","Verkopers beschrijven de onderneming; kopers beschrijven wat ze zoeken."],["SAI bekijkt het","Elke aanvraag komt eerst bij SAI. Niets wordt automatisch gepubliceerd."],["Anonieme publicatie","Na goedkeuring verschijnt een samenvatting op deze pagina, zonder namen of herkenbare details."],["We brengen beide partijen samen","Geïnteresseerden nemen contact op met SAI; we stellen partijen enkel met hun toestemming aan elkaar voor."]],
pol_t:"Ons vertrouwelijkheidsbeleid",pol:["Elke advertentie en aanvraag wordt door SAI bekeken en goedgekeurd vóór publicatie.","Bedrijfsnamen, namen van eigenaars en contactgegevens worden nooit gepubliceerd.","Alle contact tussen kopers en verkopers verloopt uitsluitend via SAI.","Uw gegevens dienen enkel om de juiste match te vinden. Ze worden nooit verkocht of gedeeld zonder uw toestemming."],
sr_eye:"Vóór u verkoopt",sr_t:"Verkoopklaar: uw onderneming waarderen en voorbereiden vóór de verkoop",sr_s:"Een onderneming die gewaardeerd en op orde is, verkoopt sneller en tegen een betere prijs.",sr:[["Waardering","We berekenen de echte waarde van de onderneming op basis van winst, activa en markt."],["Opkuis","We brengen de boekhouding op orde, corrigeren de cijfers, dichten fiscale hiaten en scheiden privé- van bedrijfsuitgaven."],["Verkoopdossier","We maken een professionele voorstelling van de onderneming, klaar voor de vragen van een koper."]],sr_cta:"Maak mijn onderneming verkoopklaar",
ls_eye:"Huidige opportuniteiten",ls_t:"Ondernemingen te koop en zoekopdrachten van kopers",tab_sale:"Te koop",tab_buy:"Kopers zoeken",empty_sale:"Er staan momenteel geen ondernemingen te koop. Nieuwe opportuniteiten verschijnen hier na controle.",empty_buy:"Er zijn momenteel geen zoekopdrachten van kopers gepubliceerd.",interested:"Ik ben geïnteresseerd",ref:"Ref.",
k_founded:"Opgericht",k_rev:"Jaaromzet",k_profit:"Nettowinst",k_emp:"Werknemers",k_price:"Vraagprijs",price_na:"Prijs op aanvraag",k_budget:"Budget",k_size:"Omvang",k_deal:"Transactie",k_when:"Termijn",wanted:"Zoekt",
fm_eye:"Dien uw aanvraag in",fm_t:"Vertel ons wat u nodig hebt",tab_s:"Verkopen",tab_b:"Kopen",
s_sector:"Activiteit van de onderneming",s_emirate:"Emiraat",s_year:"Oprichtingsjaar",s_rev:"Jaaromzet (ongeveer)",s_profit:"Nettowinst (ongeveer)",s_emp:"Aantal werknemers",s_price:"Vraagprijs (AED)",s_needval:"Ik heb nog geen prijs: ik heb een waardering nodig",s_reason:"Reden van verkoop",s_ready:"Ik wil dat SAI mijn onderneming waardeert en voorbereidt vóór publicatie (verkoopklaar)",s_desc:"Korte beschrijving",s_desc_h:"Vermeld de bedrijfsnaam niet.",
b_sector:"Gezochte activiteit",b_emirate:"Gewenst emiraat",b_budget:"Budget",b_size:"Omvang van de onderneming",b_deal:"Soort transactie",b_when:"Wanneer wilt u kopen?",b_notes:"Specifieke vereisten",b_pub:"Publiceer mijn zoekopdracht anoniem op deze pagina na controle",
c_t:"Uw contactgegevens (vertrouwelijk)",c_name:"Volledige naam",c_email:"E-mail",c_phone:"Telefoon / WhatsApp",c_consent:"Ik ga akkoord met het vertrouwelijkheidsbeleid van SAI en met contact over deze aanvraag.",opt:"optioneel",choose:"Kies…",send:"Verstuur naar SAI",sending:"Versturen…",req:"Vul de aangeduide velden in.",err:"Er ging iets mis. Probeer opnieuw, of contacteer ons via WhatsApp.",ok_t:"Dank u. Uw aanvraag is bij SAI aangekomen.",ok_s:"We bekijken ze en nemen binnen twee werkdagen contact op. Niets wordt gepubliceerd zonder uw toestemming.",again:"Nog een aanvraag versturen",
in_t:"Interesse tonen",in_s:"Uw gegevens gaan enkel naar SAI. We nemen contact op en stellen u, indien gepast, voor aan de andere partij.",in_role:"Ik ben",in_msg:"Bericht",close:"Sluiten"},
sv:{sec_co:"Om företaget",sec_fin:"Siffror och pris",sec_look:"Vad du söker",sec_deal:"Affären",mk_eye:"Företagsmarknad",mk_t:"Köp eller sälj ett företag, i förtroende.",mk_s:"Skicka in ditt företag eller din förfrågan. SAI granskar varje förfrågan och publicerar endast anonyma sammanfattningar.",sell:"Jag vill sälja mitt företag",buy:"Jag vill köpa ett företag",
how_t:"Så går det till",st:[["Fyll i ett kort formulär","Säljare beskriver företaget; köpare beskriver vad de söker."],["SAI granskar","Varje förfrågan kommer först till SAI. Inget publiceras automatiskt."],["Anonym publicering","Efter godkännande visas en sammanfattning här, utan namn eller identifierande detaljer."],["Vi kopplar ihop parterna","Intresserade kontaktar SAI, och vi presenterar parterna för varandra endast med deras samtycke."]],
pol_t:"Vår sekretesspolicy",pol:["Varje annons och förfrågan granskas och godkänns av SAI före publicering.","Företagsnamn, ägarnamn och kontaktuppgifter publiceras aldrig.","All kontakt mellan köpare och säljare sker endast via SAI.","Dina uppgifter används endast för att hitta rätt motpart. De säljs eller delas aldrig utan ditt samtycke."],
sr_eye:"Innan du säljer",sr_t:"Säljberedskap: värdera och förbered företaget före försäljning",sr_s:"Ett företag som är värderat och i ordning säljs snabbare och till ett bättre pris.",sr:[["Värdering","Vi beräknar företagets verkliga värde utifrån vinst, tillgångar och marknad."],["Uppstädning","Vi ordnar bokföringen, rättar siffrorna, täpper till skatteluckor och skiljer privata kostnader från företagets."],["Försäljningsunderlag","Vi tar fram en professionell presentation av företaget, redo för köparens frågor."]],sr_cta:"Förbered mitt företag för försäljning",
ls_eye:"Aktuella möjligheter",ls_t:"Företag till salu och köpares förfrågningar",tab_sale:"Företag till salu",tab_buy:"Köpare söker",empty_sale:"Inga företag är till salu just nu. Nya möjligheter visas här efter granskning.",empty_buy:"Inga köpförfrågningar är publicerade just nu.",interested:"Jag är intresserad",ref:"Ref.",
k_founded:"Grundat",k_rev:"Årsomsättning",k_profit:"Nettovinst",k_emp:"Anställda",k_price:"Begärt pris",price_na:"Pris på begäran",k_budget:"Budget",k_size:"Storlek",k_deal:"Affär",k_when:"Tidsram",wanted:"Söker",
fm_eye:"Skicka din förfrågan",fm_t:"Berätta vad du behöver",tab_s:"Sälja",tab_b:"Köpa",
s_sector:"Företagets verksamhet",s_emirate:"Emirat",s_year:"Grundat år",s_rev:"Årsomsättning (ungefär)",s_profit:"Nettovinst (ungefär)",s_emp:"Antal anställda",s_price:"Begärt pris (AED)",s_needval:"Jag har inget pris ännu: jag behöver en värdering",s_reason:"Skäl till försäljning",s_ready:"Jag vill att SAI värderar och förbereder företaget innan det publiceras (säljberedskap)",s_desc:"Kort beskrivning",s_desc_h:"Ange inte företagets namn.",
b_sector:"Verksamhet du söker",b_emirate:"Önskat emirat",b_budget:"Budget",b_size:"Företagets storlek",b_deal:"Typ av affär",b_when:"När vill du köpa?",b_notes:"Särskilda krav",b_pub:"Publicera min förfrågan anonymt på sidan efter granskning",
c_t:"Dina kontaktuppgifter (konfidentiella)",c_name:"Fullständigt namn",c_email:"E-post",c_phone:"Telefon / WhatsApp",c_consent:"Jag godkänner SAI:s sekretesspolicy och att bli kontaktad om denna förfrågan.",opt:"valfritt",choose:"Välj…",send:"Skicka till SAI",sending:"Skickar…",req:"Fyll i de markerade fälten.",err:"Något gick fel. Försök igen, eller kontakta oss på WhatsApp.",ok_t:"Tack. Din förfrågan har kommit fram till SAI.",ok_s:"Vi granskar den och kontaktar dig inom två arbetsdagar. Inget publiceras utan ditt godkännande.",again:"Skicka en ny förfrågan",
in_t:"Visa intresse",in_s:"Dina uppgifter går endast till SAI. Vi kontaktar dig och, när det passar, presenterar vi dig för den andra parten.",in_role:"Jag är",in_msg:"Meddelande",close:"Stäng"}
};
const t=k=>(D[lang()]||D.en)[k]??D.en[k];

/* ---------- state ---------- */
let LISTINGS={for_sale:[],wanted:[]};
const st={tab:"sale",form:"sell",sent:{sell:false,buy:false},vals:{sell:{},buy:{}},t0:Date.now()};

const ARR='<svg class="arr" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const sel=(name,list,{any=false,req=true}={})=>{const keys=Object.keys(O[list]);return `<select name="${name}" data-list="${list}" ${req?"required":""}><option value="">${esc(t("choose"))}</option>${any?`<option value="any">${esc(optLabel(list,"any"))}</option>`:""}${keys.map(k=>`<option value="${k}">${esc(optLabel(list,k))}</option>`).join("")}</select>`};
const fld=(label,input,{opt=false,hint="",wide=false}={})=>`<label class="mk-f${wide?" w":""}"><span>${esc(label)}${opt?` <i>(${esc(t("opt"))})</i>`:""}</span>${input}${hint?`<small>${esc(hint)}</small>`:""}</label>`;
const chk=(name,label,req=false)=>`<label class="mk-chk"><input type="checkbox" name="${name}" value="yes" ${req?"required":""}><span>${esc(label)}</span></label>`;
const contact=()=>`<h4 class="mk-sec">${esc(t("c_t"))}</h4><div class="mk-grid">${fld(t("c_name"),'<input name="name" autocomplete="name" required maxlength="120">')}${fld(t("c_email"),'<input name="email" type="email" autocomplete="email" required maxlength="200">')}${fld(t("c_phone"),'<input name="phone" type="tel" autocomplete="tel" required maxlength="40">')}</div><div class="mk-consent">${chk("consent",t("c_consent"),true)}</div><input type="text" name="bot-field" class="mk-hp" tabindex="-1" autocomplete="off" aria-hidden="true">`;

function sellForm(){return `<form class="mk-form" data-f="sell" novalidate>
<h4 class="mk-sec">${esc(t("sec_co"))}</h4><div class="mk-grid">
${fld(t("s_sector"),sel("activity","sector"))}${fld(t("s_emirate"),sel("emirate","emirate"))}
${fld(t("s_year"),'<input name="year_founded" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="4" required>')}${fld(t("s_emp"),'<input name="employees" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" required>')}
</div>
<h4 class="mk-sec">${esc(t("sec_fin"))}</h4><div class="mk-grid">
${fld(t("s_rev"),sel("annual_revenue","money"))}${fld(t("s_profit"),sel("net_profit","profit"))}
${fld(t("s_price"),'<input name="asking_price" inputmode="decimal" maxlength="40">')}${fld(t("s_reason"),sel("reason_for_sale","reason"))}
</div><div class="mk-checks">${chk("needs_valuation",t("s_needval"))}${chk("sale_readiness",t("s_ready"))}</div>
${fld(t("s_desc"),'<textarea name="description" rows="3" maxlength="800"></textarea>',{opt:true,hint:t("s_desc_h"),wide:true})}
${contact()}<div class="mk-send"><p class="mk-msg" role="status"></p><button class="btn btn-blush" type="submit"><span>${esc(t("send"))}</span>${ARR}</button></div></form>`}
function buyForm(){return `<form class="mk-form" data-f="buy" novalidate>
<h4 class="mk-sec">${esc(t("sec_look"))}</h4><div class="mk-grid">
${fld(t("b_sector"),sel("activity","sector",{any:true}))}${fld(t("b_emirate"),sel("emirate","emirate",{any:true}))}
${fld(t("b_budget"),sel("budget","money"))}${fld(t("b_size"),sel("business_size","size"))}
</div>
<h4 class="mk-sec">${esc(t("sec_deal"))}</h4><div class="mk-grid">
${fld(t("b_deal"),sel("deal_type","deal"))}${fld(t("b_when"),sel("timeline","when"))}
</div>${fld(t("b_notes"),'<textarea name="requirements" rows="3" maxlength="800"></textarea>',{opt:true,wide:true})}<div class="mk-checks">${chk("publish_anonymously",t("b_pub"))}</div>
${contact()}<div class="mk-send"><p class="mk-msg" role="status"></p><button class="btn btn-blush" type="submit"><span>${esc(t("send"))}</span>${ARR}</button></div></form>`}
const done=f=>`<div class="mk-done"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M7.5 12.5l3 3 6-6.5"/></svg><h4>${esc(t("ok_t"))}</h4><p>${esc(t("ok_s"))}</p><button class="btn btn-line btn-sm" type="button" data-again="${f}">${esc(t("again"))}</button></div>`;

function card(x,type){
  const kv=(k,v)=>v?`<div><dt>${esc(t(k))}</dt><dd>${esc(v)}</dd></div>`:"";
  const head=`<div class="mk-ct"><span class="mk-ref">${esc(t("ref"))} ${esc(x.ref||"")}</span><span class="mk-em">${esc(optLabel("emirate",x.emirate))}</span></div>`;
  let body;
  if(type==="sale"){
    body=`<h4>${esc(optLabel("sector",x.sector))}</h4>${x.summary?`<p>${esc(x.summary)}</p>`:""}<dl>${kv("k_founded",x.founded)}${kv("k_rev",optLabel("money",x.revenue))}${kv("k_profit",optLabel("profit",x.profit))}${kv("k_emp",x.employees)}</dl><div class="mk-price"><span>${esc(t("k_price"))}</span><b>${esc(x.price||t("price_na"))}</b></div>`;
  }else{
    body=`<h4><span class="mk-w">${esc(t("wanted"))}:</span> ${esc(optLabel("sector",x.sector))}</h4>${x.summary?`<p>${esc(x.summary)}</p>`:""}<dl>${kv("k_budget",optLabel("money",x.budget))}${kv("k_size",optLabel("size",x.size))}${kv("k_deal",optLabel("deal",x.deal))}${kv("k_when",optLabel("when",x.timeline))}</dl>`;
  }
  return `<article class="mk-card">${head}${body}<button class="btn btn-primary btn-sm" type="button" data-int="${esc(x.ref||"")}" data-type="${type}">${esc(t("interested"))}</button></article>`;
}

function render(){
  // keep what the visitor already typed
  root.querySelectorAll("form.mk-form").forEach(f=>{st.vals[f.dataset.f]=Object.fromEntries([...f.elements].filter(e=>e.name).map(e=>[e.name,e.type==="checkbox"?e.checked:e.value]))});
  const sale=(LISTINGS.for_sale||[]).filter(x=>x&&x.published!==false),want=(LISTINGS.wanted||[]).filter(x=>x&&x.published!==false);
  root.innerHTML=`
<section class="sec mk-ls" id="mk-listings"><div class="wrap">
  <div class="head"><span class="eyebrow">${esc(t("ls_eye"))}</span><h2 class="h2">${esc(t("ls_t"))}</h2></div>
  <div class="mk-tabs" role="tablist"><button type="button" role="tab" aria-selected="${st.tab==="sale"}" data-tab="sale">${esc(t("tab_sale"))} <i>${sale.length}</i></button><button type="button" role="tab" aria-selected="${st.tab==="buy"}" data-tab="buy">${esc(t("tab_buy"))} <i>${want.length}</i></button></div>
  <div class="mk-cards">${st.tab==="sale"?(sale.length?sale.map(x=>card(x,"sale")).join(""):`<p class="mk-empty">${esc(t("empty_sale"))}</p>`):(want.length?want.map(x=>card(x,"buy")).join(""):`<p class="mk-empty">${esc(t("empty_buy"))}</p>`)}</div>
</div></section>
<section class="sec mk-fs" id="mk-forms"><div class="wrap">
  <div class="head"><span class="eyebrow">${esc(t("fm_eye"))}</span><h2 class="h2">${esc(t("fm_t"))}</h2></div>
  <div class="mk-tabs" role="tablist"><button type="button" role="tab" aria-selected="${st.form==="sell"}" data-form="sell">${esc(t("sell"))}</button><button type="button" role="tab" aria-selected="${st.form==="buy"}" data-form="buy">${esc(t("buy"))}</button></div>
  <div class="mk-box">${st.sent[st.form]?done(st.form):(st.form==="sell"?sellForm():buyForm())}</div>
</div></section>
<section class="sec mk-sr"><div class="wrap">
  <div class="head"><span class="eyebrow">${esc(t("sr_eye"))}</span><h2 class="h2">${esc(t("sr_t"))}</h2><p class="lead">${esc(t("sr_s"))}</p></div>
  <div class="mk-srg">${t("sr").map((s,i)=>`<div><span class="mk-n">0${i+1}</span><h4>${esc(s[0])}</h4><p>${esc(s[1])}</p></div>`).join("")}</div>
  <div class="mk-cta"><a class="btn btn-blush" href="#mk-forms" data-go="sell" data-ready="1"><span>${esc(t("sr_cta"))}</span>${ARR}</a></div>
</div></section>
<section class="sec mk-intro"><div class="wrap">
  <h3 class="h3 mk-h" style="margin-top:0!important">${esc(t("how_t"))}</h3>
  <ol class="mk-steps">${t("st").map((s,i)=>`<li><span>${i+1}</span><b>${esc(s[0])}</b><p>${esc(s[1])}</p></li>`).join("")}</ol>
  <div class="mk-pol"><h3 class="h3">${esc(t("pol_t"))}</h3><ul>${t("pol").map(p=>`<li>${esc(p)}</li>`).join("")}</ul></div>
</div></section>
<div class="modal mk-modal" id="mkInt" aria-hidden="true"><div class="mk-dlg" role="dialog" aria-modal="true" aria-labelledby="mkIntT">
  <button type="button" class="mk-x" data-close aria-label="${esc(t("close"))}">×</button>
  <h3 class="h3" id="mkIntT">${esc(t("in_t"))} <span class="mk-ref" id="mkIntRef"></span></h3><p>${esc(t("in_s"))}</p>
  <form class="mk-form" data-f="interest" novalidate><input type="hidden" name="listing_ref"><input type="hidden" name="listing_type">
  ${fld(t("in_role"),sel("role","role"),{wide:true})}${fld(t("in_msg"),'<textarea name="message" rows="3" maxlength="800"></textarea>',{opt:true,wide:true})}
  ${contact()}<p class="mk-msg" role="status"></p><button class="btn btn-blush" type="submit"><span>${esc(t("send"))}</span>${ARR}</button></form>
</div></div>`;
  root.querySelectorAll("form.mk-form").forEach(f=>{const v=st.vals[f.dataset.f]||{};[...f.elements].forEach(e=>{if(e.name&&e.name in v){if(e.type==="checkbox")e.checked=!!v[e.name];else e.value=v[e.name]}})});
}

/* ---------- sending (Netlify Forms) ---------- */
const FORM_NAME={sell:"business-sale",buy:"business-buy",interest:"listing-interest"};
async function submit(f){
  const kind=f.dataset.f,msg=f.querySelector(".mk-msg"),btn=f.querySelector("button[type=submit]");
  if(f.elements["bot-field"].value)return;
  let bad=[];[...f.elements].forEach(e=>{e.closest(".mk-f,.mk-chk")?.classList.remove("bad");if(!e.name||!e.required)return;const empty=e.type==="checkbox"?!e.checked:!String(e.value).trim();const inv=e.type==="email"&&e.value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.value);if(empty||inv)bad.push(e)});
  if(f.elements.phone&&f.elements.phone.value.replace(/\D/g,"").length<7)bad.push(f.elements.phone);
  if(bad.length){bad.forEach(e=>e.closest(".mk-f,.mk-chk")?.classList.add("bad"));msg.textContent=t("req");msg.className="mk-msg err";bad[0].focus();return}
  if(Date.now()-st.t0<3000)return;
  const data={"form-name":FORM_NAME[kind]};
  [...f.elements].forEach(e=>{if(!e.name||e.name==="bot-field")return;if(e.type==="checkbox"){data[e.name]=e.checked?"yes":"no";return}data[e.name]=e.dataset.list?enLabel(e.dataset.list,e.value):String(e.value).trim()});
  data.language=lang();data.submitted_at=new Date().toISOString();
  btn.disabled=true;btn.querySelector("span").textContent=t("sending");msg.textContent="";msg.className="mk-msg";
  try{
    const r=await fetch("/",{method:"POST",headers:{"content-type":"application/x-www-form-urlencoded"},body:new URLSearchParams(data).toString()});
    if(!r.ok)throw new Error(r.status);
    if(kind==="interest"){f.innerHTML=done("interest").replace(/<button[^>]*data-again[^>]*>.*?<\/button>/,"");return}
    st.sent[kind]=true;st.vals[kind]={};render();document.getElementById("mk-forms").scrollIntoView({behavior:"smooth",block:"start"});
  }catch(e){msg.textContent=t("err");msg.className="mk-msg err";btn.disabled=false;btn.querySelector("span").textContent=t("send")}
}

/* ---------- events ---------- */
root.addEventListener("click",e=>{
  const go=e.target.closest("[data-go]");
  if(go){e.preventDefault();st.form=go.dataset.go;render();if(go.dataset.ready){const c=root.querySelector('[name="sale_readiness"]');if(c)c.checked=true;const n=root.querySelector('[name="needs_valuation"]');if(n)n.checked=true}document.getElementById("mk-forms").scrollIntoView({behavior:"smooth",block:"start"});return}
  const tb=e.target.closest("[data-tab]");if(tb){st.tab=tb.dataset.tab;render();return}
  const fm=e.target.closest("[data-form]");if(fm){st.form=fm.dataset.form;render();return}
  const ag=e.target.closest("[data-again]");if(ag){st.sent[ag.dataset.again]=false;render();return}
  const it=e.target.closest("[data-int]");
  if(it){const m=document.getElementById("mkInt"),f=m.querySelector("form");f.elements.listing_ref.value=it.dataset.int;f.elements.listing_type.value=it.dataset.type==="sale"?"Business for sale":"Buyer request";f.elements.role.value=it.dataset.type==="sale"?"buyer":"owner";m.querySelector("#mkIntRef").textContent="· "+t("ref")+" "+it.dataset.int;m.classList.add("open");m.setAttribute("aria-hidden","false");setTimeout(()=>f.elements.role.focus(),50);return}
  const m=e.target.closest(".mk-modal");if(m&&(e.target===m||e.target.closest("[data-close]"))){m.classList.remove("open");m.setAttribute("aria-hidden","true")}
});
root.addEventListener("submit",e=>{e.preventDefault();submit(e.target)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const m=document.getElementById("mkInt");if(m&&m.classList.contains("open")){m.classList.remove("open");m.setAttribute("aria-hidden","true")}}});
document.addEventListener("sab:lang",render);
// hero buttons outside the marketplace
document.querySelectorAll("[data-mk-go]").forEach(a=>a.addEventListener("click",e=>{e.preventDefault();st.form=a.dataset.mkGo;render();document.getElementById("mk-forms").scrollIntoView({behavior:"smooth",block:"start"})}));

render();
fetch("content/listings.json",{cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(j){LISTINGS=j;render()}}).catch(()=>{});
})();
