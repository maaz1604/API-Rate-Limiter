import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import { randomBytes } from "node:crypto";
import admin from "../src/routes/admin.routes.js";
import subscriptions from "../src/routes/subscription.routes.js";
import { User } from "../src/models/user.model.js";
import { Subscription } from "../src/models/subscription.model.js";

test("users can change their own plan and retain one active subscription", async t => {
    process.env.JWT_SECRET = randomBytes(32).toString("hex");
    const userId = new mongoose.Types.ObjectId().toString();
    const token = jwt.sign({userId, role:"user"}, process.env.JWT_SECRET);
    const session = {};
    const user = {plan:"basic", save:async options=>assert.equal(options.session,session)};
    const history = [];
    t.mock.method(mongoose.connection,"transaction",fn=>fn(session));
    t.mock.method(User,"findById",async id=>{
        assert.equal(id,userId);
        return user;
    });
    t.mock.method(Subscription,"updateMany",async (query,update,options)=>{
        assert.equal(options.session,session);
        assert.deepEqual(query,{userId,status:"active"});
        history.forEach(item=>Object.assign(item,update.$set));
    });
    t.mock.method(Subscription.prototype,"save",async function(options){
        assert.equal(options.session,session);
        await this.validate();
        history.push(this);
    });
    const server=express().use(express.json()).use("/api",admin,subscriptions).listen(0,"127.0.0.1");
    t.after(()=>server.close());
    await new Promise(resolve=>server.once("listening",resolve));
    const url="http://127.0.0.1:"+server.address().port+"/api";
    const headers={Authorization:"Bearer "+token,"Content-Type":"application/json"};
    const post=body=>fetch(url+"/subscriptions",{method:"POST",headers,body:JSON.stringify(body)});
    assert.equal((await fetch(url+"/subscriptions",{method:"POST"})).status,401);
    assert.equal((await fetch(url+"/admin/dashboard",{headers})).status,403);
    assert.equal((await post({userId:"other",plan:"pro"})).status,403);
    assert.equal((await post({plan:"unknown"})).status,400);
    assert.equal((await post({plan:"premium"})).status,201);
    assert.equal(user.plan,"premium");
    assert.equal((await post({plan:"premium"})).status,200);
    assert.equal((await post({plan:"basic"})).status,201);
    assert.equal(user.plan,"basic");
    assert.deepEqual(history.map(row=>row.status),["cancelled","active"]);
});
