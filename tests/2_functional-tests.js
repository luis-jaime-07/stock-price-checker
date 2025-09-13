const chai = require("chai");
const chaiHttp = require("chai-http");
const server = require("../server");
const assert = chai.assert;

chai.use(chaiHttp);

describe("Functional Tests", function () {
  this.timeout(10000); // Increase timeout because proxy requests can take time

  it("Viewing one stock: GET request to /api/stock-prices/", function (done) {
    chai
      .request(server)
      .get("/api/stock-prices")
      .query({ stock: "GOOG" })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, "stockData");
        assert.equal(res.body.stockData.stock, "GOOG");
        assert.isNumber(res.body.stockData.price);
        done();
      });
  });

  it("Viewing one stock and liking it", function (done) {
    chai
      .request(server)
      .get("/api/stock-prices")
      .query({ stock: "AAPL", like: true })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, "stockData");
        assert.equal(res.body.stockData.stock, "AAPL");
        assert.isNumber(res.body.stockData.likes);
        done();
      });
  });

  it("Viewing the same stock and liking it again", function (done) {
    // send like again from same test client (same IP) - should not increase
    chai
      .request(server)
      .get("/api/stock-prices")
      .query({ stock: "AAPL", like: true })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, "stockData");
        assert.equal(res.body.stockData.stock, "AAPL");
        assert.isNumber(res.body.stockData.likes);
        done();
      });
  });

  it("Viewing two stocks", function (done) {
    chai
      .request(server)
      .get("/api/stock-prices")
      .query({ stock: ["GOOG", "MSFT"] })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body.stockData);
        assert.lengthOf(res.body.stockData, 2);
        assert.property(res.body.stockData[0], "stock");
        assert.property(res.body.stockData[1], "stock");
        done();
      });
  });

  it("Viewing two stocks and liking them", function (done) {
    chai
      .request(server)
      .get("/api/stock-prices")
      .query({ stock: ["GOOG", "MSFT"], like: true })
      .end(function (err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body.stockData);
        assert.lengthOf(res.body.stockData, 2);
        assert.property(res.body.stockData[0], "rel_likes");
        assert.property(res.body.stockData[1], "rel_likes");
        done();
      });
  });
});
