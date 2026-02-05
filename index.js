import puppeteer from "puppeteer";
import axios from "axios";
import * as cheerio from "cheerio";

async function getUsdToRub() {
  const targetUrl = "https://www.cbr.ru/currency_base/daily/";

  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized"],
  });
  const page = await browser.newPage();
  await page.goto(targetUrl, { waitUntil: "domcontentloaded" });

  const response = await axios.get(targetUrl);
  const $ = cheerio.load(response.data);

  const row = $("table.data tr").filter((i, tr) => {
    return $(tr).find("td").eq(1).text().trim() === "USD";
  });

  if (!row.length) {
    console.log("Не удалось найти USD");
    await browser.close();
    return;
  }

  const values = row.find("td").map((i, td) => $(td).text().trim());

  console.log("Код валюты:", values[0]);
  console.log("Буквенный код:", values[1]);
  console.log("Единицы:", values[2]);
  console.log("Название:", values[3]);
  console.log("Курс к рублю:", values[4]);

  await browser.close();
}

getUsdToRub();
