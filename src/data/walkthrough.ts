// Props for the original <UsesWalkthrough/> — captured from the home page RSC payload.
export const WALKTHROUGH_STEPS = [
  {
    "title": "با تومان بخر",
    "body": [
      [
        "$",
        "p",
        null,
        {
          "children": "واریز تومانی، خرید در چند لحظه؛ از تتر و بیت‌کوین تا ده‌ها ارز دیگر، با نرخ شفاف پیش از تأیید."
        }
      ],
      [
        "$",
        "$L16",
        null,
        {
          "className": "chapter-link",
          "href": "/buy/USDT",
          "prefetch": false,
          "children": [
            "خرید تتر",
            [
              "$",
              "svg",
              null,
              {
                "xmlns": "http://www.w3.org/2000/svg",
                "fill": "none",
                "viewBox": "0 0 24 24",
                "strokeWidth": 1.5,
                "stroke": "currentColor",
                "aria-hidden": "true",
                "data-slot": "icon",
                "ref": "$undefined",
                "aria-labelledby": "$undefined",
                "children": [
                  null,
                  [
                    "$",
                    "path",
                    null,
                    {
                      "strokeLinecap": "round",
                      "strokeLinejoin": "round",
                      "d": "M15.75 19.5 8.25 12l7.5-7.5"
                    }
                  ]
                ]
              }
            ]
          ]
        }
      ]
    ]
  },
  {
    "title": "آنی تبدیل کن",
    "body": [
      [
        "$",
        "p",
        null,
        {
          "children": "هر دارایی را در چند ثانیه به دارایی دیگر تبدیل کن؛ بدون دفتر سفارش و بدون انتظار."
        }
      ],
      [
        "$",
        "$L16",
        null,
        {
          "className": "chapter-link",
          "href": "/prices",
          "children": [
            "قیمت‌های لحظه‌ای",
            [
              "$",
              "svg",
              null,
              {
                "xmlns": "http://www.w3.org/2000/svg",
                "fill": "none",
                "viewBox": "0 0 24 24",
                "strokeWidth": 1.5,
                "stroke": "currentColor",
                "aria-hidden": "true",
                "data-slot": "icon",
                "ref": "$undefined",
                "aria-labelledby": "$undefined",
                "children": [
                  null,
                  [
                    "$",
                    "path",
                    null,
                    {
                      "strokeLinecap": "round",
                      "strokeLinejoin": "round",
                      "d": "M15.75 19.5 8.25 12l7.5-7.5"
                    }
                  ]
                ]
              }
            ]
          ]
        }
      ]
    ]
  },
  {
    "title": "به مخاطبینت بفرست",
    "body": [
      [
        "$",
        "p",
        null,
        {
          "children": "مثل فرستادن یک پیام: داخلی، همان لحظه و همیشه بدون کارمزد."
        }
      ],
      [
        "$",
        "a",
        null,
        {
          "className": "chapter-link",
          "href": "#send",
          "children": [
            "چطور کار می‌کند",
            [
              "$",
              "svg",
              null,
              {
                "xmlns": "http://www.w3.org/2000/svg",
                "fill": "none",
                "viewBox": "0 0 24 24",
                "strokeWidth": 1.5,
                "stroke": "currentColor",
                "aria-hidden": "true",
                "data-slot": "icon",
                "ref": "$undefined",
                "aria-labelledby": "$undefined",
                "children": [
                  null,
                  [
                    "$",
                    "path",
                    null,
                    {
                      "strokeLinecap": "round",
                      "strokeLinejoin": "round",
                      "d": "M15.75 19.5 8.25 12l7.5-7.5"
                    }
                  ]
                ]
              }
            ]
          ]
        }
      ]
    ]
  },
  {
    "title": "از همان موجودی خرج کن",
    "body": [
      [
        "$",
        "p",
        null,
        {
          "children": "گیفت‌کارت و اشتراک‌های خارجی را با موجودی تومانی یا تتری‌ات بخر، بدون ویزا کارت."
        }
      ],
      [
        "$",
        "$L16",
        null,
        {
          "className": "chapter-link",
          "href": "/shop",
          "children": [
            "فروشگاه سواپ‌ولت",
            [
              "$",
              "svg",
              null,
              {
                "xmlns": "http://www.w3.org/2000/svg",
                "fill": "none",
                "viewBox": "0 0 24 24",
                "strokeWidth": 1.5,
                "stroke": "currentColor",
                "aria-hidden": "true",
                "data-slot": "icon",
                "ref": "$undefined",
                "aria-labelledby": "$undefined",
                "children": [
                  null,
                  [
                    "$",
                    "path",
                    null,
                    {
                      "strokeLinecap": "round",
                      "strokeLinejoin": "round",
                      "d": "M15.75 19.5 8.25 12l7.5-7.5"
                    }
                  ]
                ]
              }
            ]
          ]
        }
      ]
    ]
  }
] as const;
export const WALKTHROUGH_DATA = {
  "usdt": {
    "token": "USDT",
    "name": "تتر",
    "appName": "تتر (دلار)",
    "icon": "https://swapwallet.app/media/public/assets/coins/USDT.svg?v=v2.1",
    "color": "#26A17B",
    "toman": 297481,
    "usd": 1,
    "change": 0,
    "changeToman": 0.91
  },
  "irt": {
    "token": "IRT",
    "name": "تومان",
    "appName": "تومان",
    "icon": "https://swapwallet.app/media/public/assets/coins/IRT.png?v=v2.1",
    "color": "#1b8fa6",
    "toman": 1,
    "usd": 0.000003361559225631217,
    "change": null,
    "changeToman": 0
  },
  "feePct": 0.2,
  "products": [
    {
      "id": 1,
      "title": "تلگرام پرمیوم",
      "teasing": "تجربه تلگرام بدون محدودیت، سریع‌تر، کامل‌تر، بدون تبلیغ",
      "img": {
        "src": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F1d689c42-e64c-40ca-9ae6-9215df352b9a.jpg&w=384&q=75",
        "srcSet": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F1d689c42-e64c-40ca-9ae6-9215df352b9a.jpg&w=256&q=75 1x, /landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F1d689c42-e64c-40ca-9ae6-9215df352b9a.jpg&w=384&q=75 2x",
        "sizes": "$undefined"
      },
      "price": 3895000,
      "unit": "IRT",
      "delivery": "آنی"
    },
    {
      "id": 2,
      "title": "تلگرام استارز",
      "teasing": "با کمترین کارمزد بدون محدودیت",
      "img": {
        "src": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F4fef8673-2dfa-4b72-acf0-4b7461afe26c.jpg&w=384&q=75",
        "srcSet": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F4fef8673-2dfa-4b72-acf0-4b7461afe26c.jpg&w=256&q=75 1x, /landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F4fef8673-2dfa-4b72-acf0-4b7461afe26c.jpg&w=384&q=75 2x",
        "sizes": "$undefined"
      },
      "price": 494000,
      "unit": "IRT",
      "delivery": "آنی"
    },
    {
      "id": 790,
      "title": "اسپاتیفای",
      "teasing": "اشتراک Spotify Premium؛ میلیون‌ها آهنگ و پادکست بدون تبلیغ.",
      "img": {
        "src": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2Ffeac2da4-cf58-4e28-89f9-a9ca9b23b697.jpg&w=384&q=75",
        "srcSet": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2Ffeac2da4-cf58-4e28-89f9-a9ca9b23b697.jpg&w=256&q=75 1x, /landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2Ffeac2da4-cf58-4e28-89f9-a9ca9b23b697.jpg&w=384&q=75 2x",
        "sizes": "$undefined"
      },
      "price": 959000,
      "unit": "IRT",
      "delivery": null
    },
    {
      "id": 952,
      "title": "چت‌جی‌پی‌تی",
      "teasing": "اشتراک ChatGPT از OpenAI؛ دسترسی به قدرتمندترین هوش مصنوعی دنیا برای نوشتن، کدنویسی، تحقیق و خلاقیت.",
      "img": {
        "src": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F4d5c342b-efae-441d-8ca4-1b33380a8009.jpg&w=384&q=75",
        "srcSet": "/landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F4d5c342b-efae-441d-8ca4-1b33380a8009.jpg&w=256&q=75 1x, /landing/_next/image?url=https%3A%2F%2Fswapwallet.app%2Fmedia%2Fpublic%2Fmedia%2Fshop%2Fproducts%2F128052%2F4d5c342b-efae-441d-8ca4-1b33380a8009.jpg&w=384&q=75 2x",
        "sizes": "$undefined"
      },
      "price": 2698000,
      "unit": "IRT",
      "delivery": null
    }
  ]
} as const;
