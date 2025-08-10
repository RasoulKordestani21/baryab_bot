// config.js
module.exports = {
    // --- Bot Messages  ---
    botMessages: {
        start: "به ربات اعلام بار سراسری خوش آمدید! لطفا نوع کاربری خود را انتخاب کنید:",
        selectUserType: "لطفا نوع کاربری خود را انتخاب کنید:",
        awaitPhoneNumber: "لطفا شماره موبایل خود را با فرمت 09xxxxxxxxx ارسال کنید یا از دکمه 'ارسال شماره موبایل' استفاده کنید.",
        invalidPhoneNumber: "فرمت شماره موبایل صحیح نیست. لطفا دوباره تلاش کنید.\nمثال: 09123456789",
        awaitOwnerName: "لطفا نام و نام خانوادگی خود را وارد کنید:",
        awaitDriverName: "لطفا نام و نام خانوادگی خود را وارد کنید:",
        awaitTruckType: "لطفا نوع کامیون خود را از لیست زیر انتخاب کنید:",
        registrationSuccess: (name, userType) => `ثبت‌نام شما با موفقیت انجام شد، ${name} عزیز! شما به عنوان ${userType === 'owner' ? 'صاحب بار' : 'راننده'} ثبت شدید.`,

        ownerPanelMenu: "به پنل صاحب بار خوش آمدید. یکی از گزینه‌ها را انتخاب کنید:",
        driverPanelMenu: "به پنل راننده خوش آمدید. یکی از گزینه‌ها را انتخاب کنید:",

        // # Cargo Listing Flow 
        requestOriginProvince: "لطفا استان مبدا بار را انتخاب کنید:",
        requestOriginCity: (provinceName) => `لطفا شهرستان مبدا بار در استان ${provinceName} را انتخاب کنید:`,
        requestDestinationProvince: "لطفا استان مقصد بار را انتخاب کنید:",
        requestDestinationCity: (provinceName) => `لطفا شهرستان مقصد بار در استان ${provinceName} را انتخاب کنید:`,
        requestCargoType: "لطفا نوع بار را انتخاب کنید:",
        requestCargoWeight: "لطفا وزن بار را (به تن) وارد کنید:",
        requestRequiredTruckType: "لطفا نوع کامیون مورد نیاز را انتخاب کنید:",
        requestDescription: "توضیحات تکمیلی (اختیاری):",
        cargoConfirm: "آیا اطلاعات بار وارد شده صحیح است؟\n\n",
        cargoSavedAndPosted: "بار شما با موفقیت ثبت و در کانال منتشر شد!",
        cargoUpdateSuccess: "بار شما با موفقیت به‌روزرسانی شد.",
        cargoDeleteSuccess: "بار شما با موفقیت حذف شد.",
        noCargosFound: "شما باری ثبت نکرده‌اید.",

        // # Driver Cargo Search Flow 
        selectSearchFilter: "لطفا فیلترهای جستجو را انتخاب کنید:",
        noCargosMatchingFilters: "باری با فیلترهای انتخابی شما یافت نشد.",
        subscriptionRequired: "برای مشاهده اطلاعات تماس، باید اشتراک فعال داشته باشید.",
        contactInfo: (ownerName, ownerPhone) => `اطلاعات تماس صاحب بار:\nنام: ${ownerName}\nشماره: ${ownerPhone}`,
        interestExpressed: "اعلام آمادگی شما برای این بار ثبت شد. صاحب بار اطلاع‌رسانی می‌شود.",
        noInterestsFound: "راننده‌ای برای بار شما اعلام آمادگی نکرده است.",

        // # Subscription 
        chooseSubscriptionPlan: "لطفا پلن اشتراک مورد نظر خود را انتخاب کنید:",
        paymentLink: (link) => `برای پرداخت، روی لینک زیر کلیک کنید:\n${link}\nپس از پرداخت موفق، اشتراک شما فعال خواهد شد.`,
        subscriptionActive: (endDate) => `اشتراک شما تا تاریخ ${endDate} فعال است.`,
        subscriptionExpired: "اشتراک شما منقضی شده است. لطفا برای ادامه استفاده، اشتراک جدید خریداری کنید.",

        // # Profile 
        yourProfile: (user) => `**پروفایل شما:**\nنام: ${user.first_name || ''} ${user.last_name || ''}\nشماره موبایل: ${user.phone_number || ''}\nنوع کاربری: ${user.user_type === 'owner' ? 'صاحب بار' : 'راننده'}\n${user.user_type === 'driver' ? `نوع کامیون: ${user.truck_type || 'تعیین نشده'}\n` : ''}وضعیت اعتبارسنجی: ${user.is_verified ? 'تایید شده ✅' : 'در انتظار بررسی ⏳'}\nامتیاز (راننده): ${user.rating_as_driver || '0.0'}\nامتیاز (صاحب بار): ${user.rating_as_owner || '0.0'}\n${user.user_type === 'driver' ? `اشتراک: ${user.subscription_end_date ? new Date(user.subscription_end_date).toLocaleDateString('fa-IR') : 'ندارد'}\n` : ''}`,
        awaitProfileEdit: "لطفا مقادیر جدید را وارد کنید (یا 'بازگشت' برای لغو):",
        profileUpdateSuccess: "پروفایل شما با موفقیت به‌روزرسانی شد.",

        // # Admin Panel 
        adminPanelWelcome: "به پنل ادمین خوش آمدید.",
        accessDenied: "شما اجازه دسترسی به این بخش را ندارید.",
        userVerificationRequest: (name, phone) => `درخواست اعتبارسنجی از کاربر:\nنام: ${name}\nشماره: ${phone}`,
        broadcastSent: "پیام همگانی با موفقیت ارسال شد.",
        broadcastFailed: "ارسال پیام همگانی با مشکل مواجه شد.",

        // # General
        commandNotFound: "دستور شما نامفهوم است. لطفا از دکمه‌های منو استفاده کنید.",
        operationCancelled: "عملیات لغو شد.",
        tryAgain: "متاسفانه مشکلی پیش آمد. لطفا دوباره تلاش کنید.",
        supportMessage: "لطفا پیام خود را برای پشتیبانی ارسال کنید. ما در اسرع وقت پاسخ خواهیم داد.",
        adminSupportMessage: (userName, userId, message) => `پیام پشتیبانی از کاربر ${userName} (ID: ${userId}):\n${message}`,
    },

    // --- Keyboard Markups  ---
    keyboardMarkups: {
        userTypeSelection: {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'صاحب بار', callback_data: 'select_owner' }],
                    [{ text: 'راننده', callback_data: 'select_driver' }]
                ]
            }
        },
        requestContact: {
            reply_markup: {
                keyboard: [
                    [{ text: 'ارسال شماره موبایل من', request_contact: true }]
                ],
                resize_keyboard: true,
                one_time_keyboard: true
            }
        },
        ownerMenu: {
            reply_markup: {
                keyboard: [
                    [{ text: 'ثبت بار جدید' }],
                    [{ text: 'بارهای من' }],
                    [{ text: 'لیست رانندگان علاقه‌مند' }, { text: 'پشتیبانی' }]
                ],
                resize_keyboard: true
            }
        },
        driverMenu: {
            reply_markup: {
                keyboard: [
                    [{ text: 'جستجوی بار' }, { text: 'پروفایل من' }],
                    [{ text: 'خرید اشتراک' }, { text: 'پشتیبانی' }]
                ],
                resize_keyboard: true
            }
        },
        cancelButton: {
            reply_markup: {
                keyboard: [
                    [{ text: 'لغو' }]
                ],
                resize_keyboard: true,
                one_time_keyboard: true
            }
        },
        confirmOrCancel: {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'تایید ✅', callback_data: 'confirm_action' }],
                    [{ text: 'لغو ❌', callback_data: 'cancel_action' }]
                ]
            }
        },
        // # Common dynamic options (will be generated dynamically based on data)
        // # Example for truck type selection (static for now, can be dynamic)
        truckTypeSelection: {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'تریلی', callback_data: 'truck_تریلی' }, { text: 'جفت', callback_data: 'truck_جفت' }],
                    [{ text: 'تک', callback_data: 'truck_تک' }, { text: 'خاور', callback_data: 'truck_خاور' }],
                    [{ text: 'وانت', callback_data: 'truck_وانت' }, { text: 'سایر', callback_data: 'truck_سایر' }]
                ]
            }
        },
        // # Example for cargo type selection
        cargoTypeSelection: {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'کاشی', callback_data: 'cargo_کاشی' }, { text: 'مواد غذایی', callback_data: 'cargo_مواد غذایی' }],
                    [{ text: 'اثاثیه منزل', callback_data: 'cargo_اثاثیه منزل' }, { text: 'مصالح ساختمانی', callback_data: 'cargo_مصالح ساختمانی' }],
                    [{ text: 'کشاورزی', callback_data: 'cargo_کشاورزی' }, { text: 'سایر', callback_data: 'cargo_سایر' }]
                ]
            }
        },
        // # Subscription plans
        subscriptionPlansKeyboard: (plans) => {
            const buttons = Object.keys(plans).map(key => {
                const plan = plans[key];
                return [{ text: `${plan.name} (${plan.price.toLocaleString('fa-IR')} تومان)`, callback_data: `subscribe_${key}` }];
            });
            return { reply_markup: { inline_keyboard: buttons } };
        },

        // # Admin panel (will be more complex with sub-menus)
        adminMenu: {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'مدیریت کاربران', callback_data: 'admin_users' }],
                    [{ text: 'مدیریت بارها', callback_data: 'admin_cargos' }],
                    [{ text: 'اعتبارسنجی مدارک', callback_data: 'admin_verify' }],
                    [{ text: 'پیام همگانی', callback_data: 'admin_broadcast' }],
                    [{ text: 'آمار', callback_data: 'admin_stats' }]
                ]
            }
        },
        adminUserManagement: {
            reply_markup: {
                inline_keyboard: [
                    [{ text: 'لیست کاربران', callback_data: 'admin_list_users' }],
                    [{ text: 'جستجوی کاربر', callback_data: 'admin_search_user' }],
                    [{ text: 'بازگشت به پنل ادمین', callback_data: 'admin_back_to_main' }]
                ]
            }
        }
    },

    // --- Data Lists (لیست‌های ثابت داده) ---
    truckTypes: ['تریلی', 'جفت', 'تک', 'خاور', 'وانت', 'مینی‌بوس', 'سواری', 'کامیونت', 'بنز ده تن', 'ایسوزو'],
    cargoTypes: ['کاشی و سرامیک', 'مواد غذایی خشک', 'محصولات لبنی', 'اثاثیه منزل', 'فلزات و میلگرد', 'مصالح ساختمانی', 'محصولات کشاورزی', 'فرآورده‌های نفتی', 'دارو و تجهیزات پزشکی', 'ماشین‌آلات صنعتی', 'قطعات خودرو', 'حیوانات زنده', 'مواد شیمیایی', 'سایر'],
    subscriptionPlans: {
        '1_month': { name: 'اشتراک ۱ ماهه', price: 50000, duration_days: 30 },
        '3_month': { name: 'اشتراک ۳ ماهه', price: 120000, duration_days: 90 },
        '6_month': { name: 'اشتراک ۶ ماهه', price: 200000, duration_days: 180 },
        '1_year': { name: 'اشتراک ۱ ساله', price: 350000, duration_days: 365 }
    },

    // --- Critical System Settings  ---
    defaultChannelId: process.env.CHANNEL_ID, //
    adminIds: process.env.ADMIN_IDS ? process.env.ADMIN_IDS.split(',').map(id => parseInt(id.trim())) : [], 
    botUsername: "@baryabOfficialBot" 
};