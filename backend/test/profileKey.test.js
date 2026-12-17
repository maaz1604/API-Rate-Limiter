import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import express from "express";
import jwt from "jsonwebtoken";
import { User } from "../src/models/user.model.js";
import { hashKey } from "../src/utils/apiKeys.js";
import routes from "../src/routes/profileKey.routes.js";

test("profile key access and legacy migration", async t => {
    process.env.JWT_SECRET = randomBytes(32).toString("hex");
    process.env.API_KEY_ENCRYPTION_KEY = randomBytes(32).toString("hex");
    const user = { _id: "owner", apiKey: hashKey("legacy") };
    t.mock.method(User, "findById", id => ({
        select: () => id === user._id ? user : null
    }));
    t.mock.method(User, "updateOne", (query, update) => {
        assert.equal(query._id, user._id);
        assert.equal(query.apiKey, user.apiKey);
        Object.assign(user, update.$set);
        return { matchedCount: 1 };
    });
    const app = express().use(express.json()).use(routes);
    const server = app.listen(0, "127.0.0.1");
    t.after(() => server.close());
    await new Promise(resolve => server.once("listening", resolve));
    const call = (body, id = "owner") => fetch("http://127.0.0.1:" + server.address().port, {
        headers: {
            "Content-Type": "application/json",
            Authorization: id ? "Bearer " + jwt.sign({userId:id}, process.env.JWT_SECRET) : ""
        },
        method: body ? "POST" : "GET",
        body: JSON.stringify(body)
    });
    assert.equal((await call(undefined, "")).status, 401);
    assert.equal((await call(undefined, "other")).status, 404);
    assert.deepEqual(await (await call()).json(), {hasKey:true});
    assert.equal((await call({action:"save",key:"wrong"})).status,400);
    assert.equal((await call({action:"save",key:"legacy"})).status,200);
    const response = await call();
    assert.equal(response.headers.get("cache-control"),"no-store");
    assert.deepEqual(await response.json(), {apiKey:"legacy"});
    assert.equal((await call({action:"replace"})).status,409);
    delete user.encryptedKey;
    const {apiKey} = await (await call({action:"replace"})).json();
    assert.notEqual(apiKey,"legacy");
    assert.equal(user.usageKey,hashKey("legacy"));
    assert.equal(user.apiKey,hashKey(apiKey));
    assert.deepEqual(await (await call()).json(), {apiKey});
});
